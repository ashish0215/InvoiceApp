using System.ClientModel;
using System.Text.Json;
using InvoiceApp.Core.DTOs;
using InvoiceApp.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using OpenAI.Chat;

namespace InvoiceApp.Infrastructure.Services.Agent;

public class InvoiceAgentService : IInvoiceAgentService
{
    private const int MaxToolRounds = 6;
    private const int MaxOutputTokens = 2000;

    private readonly ICompanyRepository _companyRepo;
    private readonly ICustomerRepository _customerRepo;
    private readonly IInvoiceService _invoiceService;
    private readonly IConfiguration _configuration;
    private readonly ILogger<InvoiceAgentService> _logger;

    public InvoiceAgentService(
        ICompanyRepository companyRepo,
        ICustomerRepository customerRepo,
        IInvoiceService invoiceService,
        IConfiguration configuration,
        ILogger<InvoiceAgentService> logger)
    {
        _companyRepo = companyRepo;
        _customerRepo = customerRepo;
        _invoiceService = invoiceService;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<AgentChatResponse> ChatAsync(
        AgentChatRequest request,
        Guid userId,
        bool isSuperAdmin,
        CancellationToken ct = default)
    {
        var apiKey = _configuration["OpenAI:ApiKey"]
            ?? throw new InvalidOperationException("OpenAI:ApiKey is not configured.");
        var model = _configuration["OpenAI:Model"] ?? "gpt-4o-mini";

        var client = new ChatClient(model, new ApiKeyCredential(apiKey));

        // Build the conversation: system prompt + client-provided messages
        var messages = new List<ChatMessage>
        {
            new SystemChatMessage(AgentSystemPrompt.Build(DateTime.UtcNow))
        };

        foreach (var m in request.Messages)
        {
            switch (m.Role?.ToLowerInvariant())
            {
                case "user":
                    messages.Add(new UserChatMessage(m.Content));
                    break;
                case "assistant":
                    messages.Add(new AssistantChatMessage(m.Content));
                    break;
                // "system" from client is ignored — we set our own
            }
        }

        var options = new ChatCompletionOptions
        {
            MaxOutputTokenCount = MaxOutputTokens,
            Temperature = 0.2f
        };
        foreach (var tool in AgentTools.All)
        {
            options.Tools.Add(tool);
        }

        var toolCallLogs = new List<ToolCallLog>();
        AgentInvoicePreview? lastPreview = null;

        for (var round = 0; round < MaxToolRounds; round++)
        {
            ChatCompletion completion;
            try
            {
                completion = await client.CompleteChatAsync(messages, options, ct);
            }
            catch (ClientResultException ex)
            {
                _logger.LogError(ex, "OpenAI chat completion failed");
                return new AgentChatResponse(
                    $"The AI assistant is temporarily unavailable: {ex.Message}",
                    null,
                    toolCallLogs);
            }

            if (completion.FinishReason == ChatFinishReason.ToolCalls && completion.ToolCalls.Count > 0)
            {
                // Re-send the assistant turn that contained the tool calls
                messages.Add(new AssistantChatMessage(completion));

                foreach (var call in completion.ToolCalls)
                {
                    var (resultJson, preview) = await ExecuteToolAsync(call, userId, isSuperAdmin, ct);
                    if (preview is not null)
                    {
                        lastPreview = preview;
                    }

                    toolCallLogs.Add(new ToolCallLog(
                        call.FunctionName,
                        call.FunctionArguments.ToString(),
                        Truncate(resultJson, 500)));

                    _logger.LogInformation(
                        "Agent tool call [user={UserId}]: {Tool} args={Args}",
                        userId, call.FunctionName, Truncate(call.FunctionArguments.ToString(), 200));

                    messages.Add(new ToolChatMessage(call.Id, resultJson));
                }

                // Loop back and let the model process the tool results
                continue;
            }

            // Final assistant reply
            var text = string.Join("", completion.Content.Select(c => c.Text ?? ""));
            return new AgentChatResponse(text, lastPreview, toolCallLogs);
        }

        _logger.LogWarning("Agent exceeded max tool rounds ({Max}) for user {UserId}", MaxToolRounds, userId);
        return new AgentChatResponse(
            "I took too many steps trying to answer that. Could you try rephrasing?",
            lastPreview,
            toolCallLogs);
    }

    private async Task<(string resultJson, AgentInvoicePreview? preview)> ExecuteToolAsync(
        ChatToolCall call,
        Guid userId,
        bool isSuperAdmin,
        CancellationToken ct)
    {
        try
        {
            var args = AgentTools.ParseArguments(call.FunctionArguments.ToString());

            switch (call.FunctionName)
            {
                case AgentTools.ListCompanies:
                {
                    var companies = isSuperAdmin
                        ? await _companyRepo.GetAllAsync(ct)
                        : await _companyRepo.GetAllByUserAsync(userId, ct);

                    var payload = companies.Select(c => new
                    {
                        id = c.Id,
                        name = c.Name,
                        stateCode = c.StateCode,
                        stateName = c.StateName,
                        gstin = c.GSTIN,
                        invoicePrefix = c.InvoicePrefix
                    });
                    return (JsonSerializer.Serialize(payload), null);
                }

                case AgentTools.ListCustomersForCompany:
                {
                    var companyId = ReadGuid(args, "companyId");
                    if (!await CanAccessCompany(companyId, userId, isSuperAdmin, ct))
                    {
                        return (Error("Company not found or access denied."), null);
                    }

                    var customers = await _customerRepo.GetByCompanyAsync(companyId, ct);
                    var payload = customers.Select(c => new
                    {
                        id = c.Id,
                        name = c.Name,
                        stateCode = c.StateCode,
                        stateName = c.GSTState,
                        gstin = c.GSTIN
                    });
                    return (JsonSerializer.Serialize(payload), null);
                }

                case AgentTools.SearchCustomers:
                {
                    var companyId = ReadGuid(args, "companyId");
                    var query = ReadString(args, "query") ?? "";
                    if (!await CanAccessCompany(companyId, userId, isSuperAdmin, ct))
                    {
                        return (Error("Company not found or access denied."), null);
                    }

                    var customers = await _customerRepo.GetByCompanyAsync(companyId, ct);
                    var matches = customers
                        .Where(c => c.Name.Contains(query, StringComparison.OrdinalIgnoreCase))
                        .Select(c => new
                        {
                            id = c.Id,
                            name = c.Name,
                            stateCode = c.StateCode,
                            stateName = c.GSTState,
                            gstin = c.GSTIN
                        });
                    return (JsonSerializer.Serialize(matches), null);
                }

                case AgentTools.BuildInvoicePreview:
                {
                    var companyId = ReadGuid(args, "companyId");
                    var customerId = ReadGuid(args, "customerId");
                    if (!await CanAccessCompany(companyId, userId, isSuperAdmin, ct))
                    {
                        return (Error("Company not found or access denied."), null);
                    }

                    var invoiceDate = ReadDate(args, "invoiceDate") ?? DateTime.UtcNow.Date;
                    var gstRate = ReadDecimal(args, "gstRate") ?? 18m;
                    var poNumber = ReadString(args, "purchaseOrderNumber") ?? "";
                    var placeOfSupply = ReadString(args, "placeOfSupply") ?? "";
                    var notes = ReadString(args, "notes") ?? "";

                    if (!args.TryGetProperty("items", out var itemsEl) || itemsEl.ValueKind != JsonValueKind.Array || itemsEl.GetArrayLength() == 0)
                    {
                        return (Error("items array is required and must not be empty."), null);
                    }

                    var items = new List<CreateInvoiceItemRequest>();
                    foreach (var itemEl in itemsEl.EnumerateArray())
                    {
                        var description = itemEl.TryGetProperty("description", out var d) ? d.GetString() ?? "" : "";
                        var sacHsn = itemEl.TryGetProperty("sacHsn", out var s) ? s.GetString() ?? "" : "";
                        var unit = itemEl.TryGetProperty("unit", out var u) ? u.GetString() ?? "NOS" : "NOS";
                        var qty = itemEl.TryGetProperty("qty", out var q) ? q.GetDecimal() : 0m;
                        var rate = itemEl.TryGetProperty("rate", out var r) ? r.GetDecimal() : 0m;
                        items.Add(new CreateInvoiceItemRequest(description, sacHsn, unit, qty, rate));
                    }

                    var createRequest = new CreateInvoiceRequest(
                        companyId, customerId, invoiceDate,
                        poNumber, null,
                        placeOfSupply, "", gstRate,
                        notes, items);

                    var preview = await _invoiceService.BuildPreviewAsync(createRequest, ct);

                    var summary = new
                    {
                        preview.CompanyName,
                        preview.CustomerName,
                        preview.SubTotal,
                        preview.CGSTAmount,
                        preview.SGSTAmount,
                        preview.IGSTAmount,
                        preview.GrandTotal,
                        itemCount = preview.Items.Count
                    };
                    return (JsonSerializer.Serialize(summary), preview);
                }

                default:
                    return (Error($"Unknown tool: {call.FunctionName}"), null);
            }
        }
        catch (KeyNotFoundException ex)
        {
            return (Error(ex.Message), null);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Agent tool {Tool} threw an exception", call.FunctionName);
            return (Error($"Tool {call.FunctionName} failed: {ex.Message}"), null);
        }
    }

    private async Task<bool> CanAccessCompany(Guid companyId, Guid userId, bool isSuperAdmin, CancellationToken ct)
    {
        if (isSuperAdmin) return true;
        var company = await _companyRepo.GetByIdAsync(companyId, ct);
        return company is not null && company.UserId == userId;
    }

    private static string Error(string message) =>
        JsonSerializer.Serialize(new { error = message });

    private static Guid ReadGuid(JsonElement el, string name)
    {
        if (!el.TryGetProperty(name, out var prop) || prop.ValueKind == JsonValueKind.Null)
        {
            throw new ArgumentException($"{name} is required");
        }
        return Guid.Parse(prop.GetString()!);
    }

    private static string? ReadString(JsonElement el, string name) =>
        el.TryGetProperty(name, out var prop) && prop.ValueKind == JsonValueKind.String
            ? prop.GetString()
            : null;

    private static decimal? ReadDecimal(JsonElement el, string name)
    {
        if (!el.TryGetProperty(name, out var prop)) return null;
        return prop.ValueKind switch
        {
            JsonValueKind.Number => prop.GetDecimal(),
            JsonValueKind.String when decimal.TryParse(prop.GetString(), out var v) => v,
            _ => null
        };
    }

    private static DateTime? ReadDate(JsonElement el, string name)
    {
        if (!el.TryGetProperty(name, out var prop) || prop.ValueKind != JsonValueKind.String) return null;
        return DateTime.TryParse(prop.GetString(), out var d) ? d : null;
    }

    private static string Truncate(string s, int max) =>
        string.IsNullOrEmpty(s) || s.Length <= max ? s : s[..max] + "...";
}
