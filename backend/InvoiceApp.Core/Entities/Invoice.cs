namespace InvoiceApp.Core.Entities;

public class Invoice
{
    public Guid Id { get; set; }
    public Guid CompanyId { get; set; }
    public Guid CustomerId { get; set; }

    public string InvoiceNo { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public string PurchaseOrderNumber { get; set; } = string.Empty;
    public DateTime? PurchaseOrderDate { get; set; }
    public string PlaceOfSupply { get; set; } = string.Empty;
    public string DeliveryDate { get; set; } = string.Empty;

    // Amounts
    public decimal SubTotal { get; set; }
    public decimal GSTRate { get; set; } = 18;
    public decimal CGSTRate { get; set; }
    public decimal CGSTAmount { get; set; }
    public decimal SGSTRate { get; set; }
    public decimal SGSTAmount { get; set; }
    public decimal IGSTRate { get; set; }
    public decimal IGSTAmount { get; set; }
    public decimal GrandTotal { get; set; }
    public string AmountInWords { get; set; } = string.Empty;

    public string Notes { get; set; } = string.Empty;
    public string Status { get; set; } = "Draft"; // Draft, Sent, Paid

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Company Company { get; set; } = null!;
    public Customer Customer { get; set; } = null!;
    public ICollection<InvoiceItem> Items { get; set; } = new List<InvoiceItem>();
}
