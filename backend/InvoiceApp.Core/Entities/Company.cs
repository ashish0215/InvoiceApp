namespace InvoiceApp.Core.Entities;

public class Company
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string GSTIN { get; set; } = string.Empty;
    public string PAN { get; set; } = string.Empty;
    public int StateCode { get; set; }
    public string StateName { get; set; } = string.Empty;
    public string InvoicePrefix { get; set; } = string.Empty;
    public int NextInvoiceNumber { get; set; } = 1;

    // Bank Details
    public string BankName { get; set; } = string.Empty;
    public string BankAccountName { get; set; } = string.Empty;
    public string BankAccountNo { get; set; } = string.Empty;
    public string BankIFSC { get; set; } = string.Empty;

    // Terms & Conditions
    public string TermsAndConditions { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public AppUser User { get; set; } = null!;
    public ICollection<Customer> Customers { get; set; } = new List<Customer>();
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
}
