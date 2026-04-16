namespace InvoiceApp.Core.DTOs;

public record AgentChatRequest(List<AgentMessage> Messages);

public record AgentMessage(string Role, string Content);

public record AgentChatResponse(
    string Reply,
    AgentInvoicePreview? InvoicePreview,
    List<ToolCallLog> ToolCalls);

public record ToolCallLog(string Tool, string Arguments, string Result);

public record AgentInvoicePreview(
    Guid CompanyId,
    string CompanyName,
    Guid CustomerId,
    string CustomerName,
    DateTime InvoiceDate,
    decimal GSTRate,
    decimal SubTotal,
    decimal CGSTRate,
    decimal CGSTAmount,
    decimal SGSTRate,
    decimal SGSTAmount,
    decimal IGSTRate,
    decimal IGSTAmount,
    decimal GrandTotal,
    List<AgentInvoicePreviewItem> Items,
    // Full request the frontend can POST back verbatim to /api/invoices
    CreateInvoiceRequest CreateRequest);

public record AgentInvoicePreviewItem(
    string Description,
    string SACHSN,
    string Unit,
    decimal Qty,
    decimal Rate,
    decimal Amount);
