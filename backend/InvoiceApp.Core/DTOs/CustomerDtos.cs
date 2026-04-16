namespace InvoiceApp.Core.DTOs;

public record CreateCustomerRequest(
    Guid CompanyId, string Name, string Address, string Phone, string Email,
    string GSTIN, string GSTState, int StateCode);

public record UpdateCustomerRequest(
    string Name, string Address, string Phone, string Email,
    string GSTIN, string GSTState, int StateCode);

public record CustomerResponse(
    Guid Id, Guid CompanyId, string Name, string Address, string Phone, string Email,
    string GSTIN, string GSTState, int StateCode, DateTime CreatedAt);
