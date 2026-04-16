namespace InvoiceApp.Core.DTOs;

public record CreateInvoiceRequest(
    Guid CompanyId, Guid CustomerId, DateTime InvoiceDate,
    string PurchaseOrderNumber, DateTime? PurchaseOrderDate,
    string PlaceOfSupply, string DeliveryDate, decimal GSTRate,
    string Notes, List<CreateInvoiceItemRequest> Items);

public record CreateInvoiceItemRequest(
    string Description, string SACHSN, string Unit, decimal Qty, decimal Rate);

public record UpdateInvoiceRequest(
    Guid CustomerId, DateTime InvoiceDate,
    string PurchaseOrderNumber, DateTime? PurchaseOrderDate,
    string PlaceOfSupply, string DeliveryDate, decimal GSTRate,
    string Notes, string Status, List<CreateInvoiceItemRequest> Items);

public record InvoiceResponse(
    Guid Id, Guid CompanyId, Guid CustomerId,
    string InvoiceNo, DateTime InvoiceDate,
    string PurchaseOrderNumber, DateTime? PurchaseOrderDate,
    string PlaceOfSupply, string DeliveryDate,
    decimal SubTotal, decimal GSTRate,
    decimal CGSTRate, decimal CGSTAmount,
    decimal SGSTRate, decimal SGSTAmount,
    decimal IGSTRate, decimal IGSTAmount,
    decimal GrandTotal, string AmountInWords,
    string Notes, string Status,
    CompanyResponse Company, CustomerResponse Customer,
    List<InvoiceItemResponse> Items, DateTime CreatedAt);

public record InvoiceListResponse(
    Guid Id, string InvoiceNo, DateTime InvoiceDate,
    string CustomerName, decimal GrandTotal, string Status, DateTime CreatedAt);

public record InvoiceItemResponse(
    Guid Id, int SNo, string Description, string SACHSN,
    string Unit, decimal Qty, decimal Rate, decimal Amount);
