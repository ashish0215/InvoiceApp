using System.Text.Json;
using OpenAI.Chat;

namespace InvoiceApp.Infrastructure.Services.Agent;

/// <summary>
/// OpenAI function/tool definitions the invoice agent is allowed to call.
/// Each tool corresponds to a local service method wired up in InvoiceAgentService.
/// </summary>
internal static class AgentTools
{
    public const string ListCompanies = "list_companies";
    public const string ListCustomersForCompany = "list_customers_for_company";
    public const string SearchCustomers = "search_customers";
    public const string BuildInvoicePreview = "build_invoice_preview";

    public static IList<ChatTool> All => new List<ChatTool>
    {
        ChatTool.CreateFunctionTool(
            functionName: ListCompanies,
            functionDescription: "Returns the list of companies the current user owns. Call this first to find the company the user is invoicing from.",
            functionParameters: BinaryData.FromString("""
            {
              "type": "object",
              "properties": {},
              "required": []
            }
            """)),

        ChatTool.CreateFunctionTool(
            functionName: ListCustomersForCompany,
            functionDescription: "Returns all customers belonging to a given company. Use when you know the company and need to see its customers.",
            functionParameters: BinaryData.FromString("""
            {
              "type": "object",
              "properties": {
                "companyId": { "type": "string", "description": "GUID of the company" }
              },
              "required": ["companyId"]
            }
            """)),

        ChatTool.CreateFunctionTool(
            functionName: SearchCustomers,
            functionDescription: "Search for a customer within a specific company by a case-insensitive name substring. Use when the user mentioned a customer name.",
            functionParameters: BinaryData.FromString("""
            {
              "type": "object",
              "properties": {
                "companyId": { "type": "string", "description": "GUID of the company" },
                "query": { "type": "string", "description": "Substring to search the customer name for" }
              },
              "required": ["companyId", "query"]
            }
            """)),

        ChatTool.CreateFunctionTool(
            functionName: BuildInvoicePreview,
            functionDescription: "Computes an invoice preview with subtotal, GST split, and grand total without saving to the database. Call this only once you know the companyId, customerId, and all line items.",
            functionParameters: BinaryData.FromString("""
            {
              "type": "object",
              "properties": {
                "companyId": { "type": "string", "description": "GUID of the selling company" },
                "customerId": { "type": "string", "description": "GUID of the customer to bill" },
                "invoiceDate": { "type": "string", "description": "ISO 8601 date, e.g. 2026-04-10. Defaults to today if omitted." },
                "gstRate": { "type": "number", "description": "Total GST rate percentage. Defaults to 18 if omitted." },
                "purchaseOrderNumber": { "type": "string", "description": "Optional PO number" },
                "placeOfSupply": { "type": "string", "description": "Optional place of supply" },
                "notes": { "type": "string", "description": "Optional invoice notes" },
                "items": {
                  "type": "array",
                  "description": "Line items on the invoice",
                  "items": {
                    "type": "object",
                    "properties": {
                      "description": { "type": "string" },
                      "sacHsn": { "type": "string" },
                      "unit": { "type": "string", "description": "e.g. NOS, KG, PCS" },
                      "qty": { "type": "number" },
                      "rate": { "type": "number", "description": "Per-unit price in INR" }
                    },
                    "required": ["description", "qty", "rate"]
                  }
                }
              },
              "required": ["companyId", "customerId", "items"]
            }
            """))
    };

    public static JsonElement ParseArguments(string json)
    {
        using var doc = JsonDocument.Parse(string.IsNullOrWhiteSpace(json) ? "{}" : json);
        return doc.RootElement.Clone();
    }
}
