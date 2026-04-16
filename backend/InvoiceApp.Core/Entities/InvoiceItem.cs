namespace InvoiceApp.Core.Entities;

public class InvoiceItem
{
    public Guid Id { get; set; }
    public Guid InvoiceId { get; set; }
    public int SNo { get; set; }
    public string Description { get; set; } = string.Empty;
    public string SACHSN { get; set; } = string.Empty;
    public string Unit { get; set; } = "NOS";
    public decimal Qty { get; set; }
    public decimal Rate { get; set; }
    public decimal Amount { get; set; }

    // Navigation
    public Invoice Invoice { get; set; } = null!;
}
