namespace InvoiceApp.Core.DTOs;

public record CreateCompanyRequest(
    string Name, string Address, string Phone, string Email,
    string GSTIN, string PAN, int StateCode, string StateName,
    string InvoicePrefix, string BankName, string BankAccountName,
    string BankAccountNo, string BankIFSC, string TermsAndConditions);

public record UpdateCompanyRequest(
    string Name, string Address, string Phone, string Email,
    string GSTIN, string PAN, int StateCode, string StateName,
    string InvoicePrefix, string BankName, string BankAccountName,
    string BankAccountNo, string BankIFSC, string TermsAndConditions);

public record CompanyResponse(
    Guid Id, string Name, string Address, string Phone, string Email,
    string GSTIN, string PAN, int StateCode, string StateName,
    string InvoicePrefix, int NextInvoiceNumber,
    string BankName, string BankAccountName, string BankAccountNo, string BankIFSC,
    string TermsAndConditions, DateTime CreatedAt);
