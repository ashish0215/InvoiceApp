using InvoiceApp.Core.Entities;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace InvoiceApp.Infrastructure.Services;

public static class PdfService
{
    private static readonly string PrimaryColor = "#1e3a5f";
    private static readonly string AccentColor = "#2563eb";
    private static readonly string LightBg = "#f0f4f8";
    private static readonly string BorderColor = "#cbd5e1";

    public static byte[] GenerateInvoicePdf(Invoice invoice)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(30);
                page.DefaultTextStyle(x => x.FontSize(9).FontColor(Colors.Grey.Darken4));

                page.Content().Column(col =>
                {
                    col.Item().Element(c => ComposeHeader(c, invoice));
                    col.Item().PaddingVertical(8);
                    col.Item().Element(c => ComposeCustomerSection(c, invoice));
                    col.Item().PaddingVertical(8);
                    col.Item().Element(c => ComposeItemsTable(c, invoice));
                    col.Item().PaddingVertical(6);
                    col.Item().Element(c => ComposeTotalsSection(c, invoice));
                    col.Item().PaddingVertical(10);
                    col.Item().Element(c => ComposeFooter(c, invoice));
                });
            });
        });

        return document.GeneratePdf();
    }

    private static void ComposeHeader(IContainer container, Invoice invoice)
    {
        var company = invoice.Company;

        container.Column(col =>
        {
            // Top bar
            col.Item().Background(PrimaryColor).Padding(12).Row(row =>
            {
                row.RelativeItem().Column(left =>
                {
                    left.Item().Text("TAX INVOICE").FontSize(18).Bold().FontColor(Colors.White);
                    left.Item().Text("Original Copy").FontSize(8).FontColor("#93c5fd").Italic();
                });
                row.RelativeItem().AlignRight().Column(right =>
                {
                    right.Item().AlignRight().Text(invoice.InvoiceNo).FontSize(14).Bold().FontColor(Colors.White);
                    right.Item().AlignRight().Text($"Date: {invoice.InvoiceDate:dd MMM yyyy}").FontSize(9).FontColor("#93c5fd");
                });
            });

            col.Item().PaddingTop(12);

            // Company info + Invoice metadata
            col.Item().Row(row =>
            {
                // Left: Company details
                row.RelativeItem(5).Column(left =>
                {
                    left.Item().Text(company.Name).FontSize(16).Bold().FontColor(PrimaryColor);
                    left.Item().PaddingTop(3);
                    left.Item().Text(company.Address).FontSize(8.5f).FontColor(Colors.Grey.Darken2);
                    left.Item().Text($"Phone: {company.Phone}").FontSize(8.5f).FontColor(Colors.Grey.Darken2);
                    left.Item().Text($"Email: {company.Email}").FontSize(8.5f).FontColor(Colors.Grey.Darken2);
                    left.Item().PaddingTop(6);
                    left.Item().Row(gstRow =>
                    {
                        gstRow.AutoItem().Background("#eff6ff").Border(0.5f).BorderColor(BorderColor).Padding(4).Column(g =>
                        {
                            g.Item().Text("GSTIN").FontSize(7).FontColor(Colors.Grey.Darken1);
                            g.Item().Text(company.GSTIN).FontSize(9).Bold().FontColor(PrimaryColor);
                        });
                        gstRow.AutoItem().PaddingLeft(6).Background("#eff6ff").Border(0.5f).BorderColor(BorderColor).Padding(4).Column(g =>
                        {
                            g.Item().Text("PAN").FontSize(7).FontColor(Colors.Grey.Darken1);
                            g.Item().Text(company.PAN).FontSize(9).Bold().FontColor(PrimaryColor);
                        });
                        gstRow.AutoItem().PaddingLeft(6).Background("#eff6ff").Border(0.5f).BorderColor(BorderColor).Padding(4).Column(g =>
                        {
                            g.Item().Text("STATE").FontSize(7).FontColor(Colors.Grey.Darken1);
                            g.Item().Text($"{company.StateName} ({company.StateCode})").FontSize(9).Bold().FontColor(PrimaryColor);
                        });
                    });
                });

                row.ConstantItem(10);

                // Right: Invoice metadata
                row.RelativeItem(4).Border(0.5f).BorderColor(BorderColor).Column(meta =>
                {
                    void MetaRow(string label, string value, bool highlight = false)
                    {
                        meta.Item().BorderBottom(0.5f).BorderColor(BorderColor).Row(r =>
                        {
                            r.RelativeItem().Padding(5).Text(label).FontSize(7.5f).FontColor(Colors.Grey.Darken1).SemiBold();
                            r.RelativeItem().Padding(5).Background(highlight ? "#eff6ff" : Colors.White)
                                .Text(value).FontSize(8).Bold().FontColor(PrimaryColor);
                        });
                    }

                    MetaRow("INVOICE NO", invoice.InvoiceNo, true);
                    MetaRow("INVOICE DATE", invoice.InvoiceDate.ToString("dd/MM/yyyy"));
                    MetaRow("PO NUMBER", invoice.PurchaseOrderNumber);
                    MetaRow("PO DATE", invoice.PurchaseOrderDate?.ToString("dd/MM/yyyy") ?? "-");
                    MetaRow("PLACE OF SUPPLY", invoice.PlaceOfSupply);
                    meta.Item().Row(r =>
                    {
                        r.RelativeItem().Padding(5).Text("DELIVERY DATE").FontSize(7.5f).FontColor(Colors.Grey.Darken1).SemiBold();
                        r.RelativeItem().Padding(5).Text(invoice.DeliveryDate).FontSize(8).Bold().FontColor(PrimaryColor);
                    });
                });
            });
        });
    }

    private static void ComposeCustomerSection(IContainer container, Invoice invoice)
    {
        container.Background(LightBg).Border(0.5f).BorderColor(BorderColor).Padding(12).Column(col =>
        {
            col.Item().Text("BILL TO").FontSize(7).FontColor(Colors.Grey.Darken1).SemiBold();
            col.Item().PaddingTop(3);
            col.Item().Text(invoice.Customer.Name).FontSize(12).Bold().FontColor(PrimaryColor);
            col.Item().PaddingTop(2);
            col.Item().Text(invoice.Customer.Address).FontSize(8.5f).FontColor(Colors.Grey.Darken2);
            col.Item().PaddingTop(4);
            col.Item().Row(row =>
            {
                row.AutoItem().Background(Colors.White).Border(0.5f).BorderColor(BorderColor).Padding(4).Column(g =>
                {
                    g.Item().Text("GSTIN").FontSize(7).FontColor(Colors.Grey.Darken1);
                    g.Item().Text(invoice.Customer.GSTIN).FontSize(8.5f).Bold().FontColor(PrimaryColor);
                });
                row.AutoItem().PaddingLeft(8).Background(Colors.White).Border(0.5f).BorderColor(BorderColor).Padding(4).Column(g =>
                {
                    g.Item().Text("GST STATE").FontSize(7).FontColor(Colors.Grey.Darken1);
                    g.Item().Text($"{invoice.Customer.GSTState} ({invoice.Customer.StateCode:D2})").FontSize(8.5f).Bold().FontColor(PrimaryColor);
                });
            });
        });
    }

    private static void ComposeItemsTable(IContainer container, Invoice invoice)
    {
        container.Table(table =>
        {
            table.ColumnsDefinition(c =>
            {
                c.ConstantColumn(35);   // SNo
                c.RelativeColumn(6);    // Description
                c.ConstantColumn(65);   // SAC/HSN
                c.ConstantColumn(45);   // Unit
                c.ConstantColumn(45);   // Qty
                c.ConstantColumn(75);   // Rate
                c.ConstantColumn(80);   // Amount
            });

            // Header
            table.Header(header =>
            {
                void HC(string text) => header.Cell().Background(PrimaryColor)
                    .Padding(6).AlignCenter().Text(text).FontSize(8).Bold().FontColor(Colors.White);

                HC("SNo");
                header.Cell().Background(PrimaryColor).Padding(6).Text("Description").FontSize(8).Bold().FontColor(Colors.White);
                HC("SAC/HSN");
                HC("Unit");
                HC("Qty");
                header.Cell().Background(PrimaryColor).Padding(6).AlignRight().Text("Rate").FontSize(8).Bold().FontColor(Colors.White);
                header.Cell().Background(PrimaryColor).Padding(6).AlignRight().Text("Amount").FontSize(8).Bold().FontColor(Colors.White);
            });

            // Rows
            var isAlt = false;
            foreach (var item in invoice.Items.OrderBy(i => i.SNo))
            {
                var bg = isAlt ? LightBg : "#ffffff";

                table.Cell().Background(bg).BorderBottom(0.5f).BorderColor(BorderColor).Padding(6).AlignCenter().Text(item.SNo.ToString()).FontSize(8.5f);
                table.Cell().Background(bg).BorderBottom(0.5f).BorderColor(BorderColor).Padding(6).Text(item.Description).FontSize(8.5f);
                table.Cell().Background(bg).BorderBottom(0.5f).BorderColor(BorderColor).Padding(6).AlignCenter().Text(item.SACHSN).FontSize(8.5f);
                table.Cell().Background(bg).BorderBottom(0.5f).BorderColor(BorderColor).Padding(6).AlignCenter().Text(item.Unit).FontSize(8.5f);
                table.Cell().Background(bg).BorderBottom(0.5f).BorderColor(BorderColor).Padding(6).AlignCenter().Text(item.Qty.ToString("0.##")).FontSize(8.5f);
                table.Cell().Background(bg).BorderBottom(0.5f).BorderColor(BorderColor).Padding(6).AlignRight().Text(item.Rate.ToString("N2")).FontSize(8.5f);
                table.Cell().Background(bg).BorderBottom(0.5f).BorderColor(BorderColor).Padding(6).AlignRight().Text(item.Amount.ToString("N2")).FontSize(8.5f).Bold();

                isAlt = !isAlt;
            }
        });
    }

    private static void ComposeTotalsSection(IContainer container, Invoice invoice)
    {
        container.Row(row =>
        {
            // Left: Amount in words + Bank details
            row.RelativeItem(6).Column(left =>
            {
                // Amount in words
                left.Item().Background("#fefce8").Border(0.5f).BorderColor("#fde68a").Padding(8).Column(w =>
                {
                    w.Item().Text("AMOUNT IN WORDS").FontSize(7).FontColor(Colors.Grey.Darken1).SemiBold();
                    w.Item().PaddingTop(2);
                    w.Item().Text(invoice.AmountInWords).FontSize(9).Bold().FontColor("#92400e").Italic();
                });

                left.Item().PaddingTop(10);

                // Bank details
                left.Item().Background(LightBg).Border(0.5f).BorderColor(BorderColor).Padding(8).Column(bank =>
                {
                    bank.Item().Text("BANK DETAILS").FontSize(7).FontColor(Colors.Grey.Darken1).SemiBold();
                    bank.Item().PaddingTop(3);
                    bank.Item().Text($"Bank: {invoice.Company.BankName}").FontSize(8.5f).FontColor(Colors.Grey.Darken3);
                    bank.Item().Text($"A/C Name: {invoice.Company.BankAccountName}").FontSize(8.5f).FontColor(Colors.Grey.Darken3);
                    bank.Item().Text($"A/C No: {invoice.Company.BankAccountNo}").FontSize(8.5f).Bold().FontColor(PrimaryColor);
                    bank.Item().Text($"IFSC: {invoice.Company.BankIFSC}").FontSize(8.5f).Bold().FontColor(PrimaryColor);
                });
            });

            row.ConstantItem(12);

            // Right: Totals
            row.RelativeItem(4).Column(right =>
            {
                void TotalRow(string label, string value, bool isFinal = false)
                {
                    right.Item().Background(isFinal ? PrimaryColor : Colors.White)
                        .BorderBottom(0.5f).BorderColor(BorderColor).Padding(6).Row(r =>
                    {
                        r.RelativeItem().AlignRight().Text(label).FontSize(8.5f).SemiBold()
                            .FontColor(isFinal ? Colors.White : Colors.Grey.Darken2);
                        r.ConstantItem(10);
                        r.RelativeItem().AlignRight().Text(value).FontSize(isFinal ? 10 : 8.5f).Bold()
                            .FontColor(isFinal ? Colors.White : PrimaryColor);
                    });
                }

                TotalRow("Sub Total", invoice.SubTotal.ToString("N2"));

                if (invoice.CGSTAmount > 0)
                {
                    TotalRow($"CGST @ {invoice.CGSTRate:0.##}%", invoice.CGSTAmount.ToString("N2"));
                    TotalRow($"SGST @ {invoice.SGSTRate:0.##}%", invoice.SGSTAmount.ToString("N2"));
                }
                if (invoice.IGSTAmount > 0)
                {
                    TotalRow($"IGST @ {invoice.IGSTRate:0.##}%", invoice.IGSTAmount.ToString("N2"));
                }

                TotalRow("GRAND TOTAL", invoice.GrandTotal.ToString("N2"), true);
            });
        });
    }

    private static void ComposeFooter(IContainer container, Invoice invoice)
    {
        container.Column(col =>
        {
            // Terms & Conditions
            if (!string.IsNullOrEmpty(invoice.Company.TermsAndConditions))
            {
                col.Item().Border(0.5f).BorderColor(BorderColor).Padding(8).Column(terms =>
                {
                    terms.Item().Text("TERMS & CONDITIONS").FontSize(7).FontColor(Colors.Grey.Darken1).SemiBold();
                    terms.Item().PaddingTop(3);
                    var lines = invoice.Company.TermsAndConditions.Split('\n');
                    foreach (var line in lines)
                    {
                        if (!string.IsNullOrWhiteSpace(line))
                            terms.Item().Text(line.Trim()).FontSize(7.5f).FontColor(Colors.Grey.Darken2);
                    }
                });
            }

            col.Item().PaddingTop(20);

            // Signature
            col.Item().Row(sigRow =>
            {
                sigRow.RelativeItem();
                sigRow.RelativeItem().Column(sig =>
                {
                    sig.Item().AlignCenter().Text($"For {invoice.Company.Name}").FontSize(10).Bold().FontColor(PrimaryColor);
                    sig.Item().PaddingTop(35);
                    sig.Item().AlignCenter().LineHorizontal(1).LineColor(BorderColor);
                    sig.Item().PaddingTop(3);
                    sig.Item().AlignCenter().Text("Authorized Signatory").FontSize(8).FontColor(Colors.Grey.Darken1);
                });
            });
        });
    }
}
