using System.Security.Claims;
using InvoiceApp.Core.DTOs;
using InvoiceApp.Core.Interfaces;

namespace InvoiceApp.API.Handlers;

public static class AgentHandler
{
    public static async Task<IResult> Chat(
        AgentChatRequest request,
        IInvoiceAgentService agent,
        ClaimsPrincipal user,
        CancellationToken ct)
    {
        if (request.Messages is null || request.Messages.Count == 0)
        {
            return Results.BadRequest(new { error = "messages is required and must contain at least one message." });
        }

        var userId = AuthHandlers.GetUserId(user);
        var isSuperAdmin = user.FindFirstValue(ClaimTypes.Role) == "SuperAdmin";

        var response = await agent.ChatAsync(request, userId, isSuperAdmin, ct);
        return Results.Ok(response);
    }
}
