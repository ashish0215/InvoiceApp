using InvoiceApp.Core.DTOs;
using InvoiceApp.Core.Entities;
using InvoiceApp.Core.Interfaces;

namespace InvoiceApp.Infrastructure.Services;

public class InvoiceService : IInvoiceService
{
    private readonly IInvoiceRepository _invoiceRepo;
    private readonly ICompanyRepository _companyRepo;
    private readonly ICustomerRepository _customerRepo;

    public InvoiceService(IInvoiceRepository invoiceRepo, ICompanyRepository companyRepo, ICustomerRepository customerRepo)
    {
        _invoiceRepo = invoiceRepo;
        _companyRepo = companyRepo;
        _customerRepo = customerRepo;
    }

    public async Task<InvoiceResponse> CreateInvoiceAsync(CreateInvoiceRequest request, CancellationToken ct = default)
    {
        var company = await _companyRepo.GetByIdAsync(request.CompanyId, ct)
            ?? throw new KeyNotFoundException($"Company {request.CompanyId} not found");
        var customer = await _customerRepo.GetByIdAsync(request.CustomerId, ct)
            ?? throw new KeyNotFoundException($"Customer {request.CustomerId} not found");

        var invoiceNo = await _companyRepo.GenerateNextInvoiceNumberAsync(request.CompanyId, ct);

        var invoice = new Invoice
        {
            CompanyId = request.CompanyId,
            CustomerId = request.CustomerId,
            InvoiceNo = invoiceNo,
            InvoiceDate = DateTime.SpecifyKind(request.InvoiceDate, DateTimeKind.Utc),
            PurchaseOrderNumber = request.PurchaseOrderNumber ?? "",
            PurchaseOrderDate = request.PurchaseOrderDate.HasValue ? DateTime.SpecifyKind(request.PurchaseOrderDate.Value, DateTimeKind.Utc) : null,
            PlaceOfSupply = request.PlaceOfSupply ?? "",
            DeliveryDate = request.DeliveryDate ?? "",
            GSTRate = request.GSTRate,
            Notes = request.Notes ?? "",
            Status = "Draft"
        };

        // Build items
        var sno = 1;
        foreach (var item in request.Items)
        {
            invoice.Items.Add(new InvoiceItem
            {
                SNo = sno++,
                Description = item.Description,
                SACHSN = item.SACHSN ?? "",
                Unit = item.Unit ?? "NOS",
                Qty = item.Qty,
                Rate = item.Rate,
                Amount = Math.Round(item.Qty * item.Rate, 2)
            });
        }

        // Calculate totals
        CalculateGST(invoice, company, customer);

        var created = await _invoiceRepo.CreateAsync(invoice, ct);

        // Reload with includes
        var full = await _invoiceRepo.GetByIdAsync(created.Id, ct);
        return MapToResponse(full!);
    }

    public async Task<InvoiceResponse> UpdateInvoiceAsync(Guid id, UpdateInvoiceRequest request, CancellationToken ct = default)
    {
        var invoice = await _invoiceRepo.GetByIdAsync(id, ct)
            ?? throw new KeyNotFoundException($"Invoice {id} not found");
        var company = invoice.Company;
        var customer = await _customerRepo.GetByIdAsync(request.CustomerId, ct)
            ?? throw new KeyNotFoundException($"Customer {request.CustomerId} not found");

        invoice.CustomerId = request.CustomerId;
        invoice.InvoiceDate = DateTime.SpecifyKind(request.InvoiceDate, DateTimeKind.Utc);
        invoice.PurchaseOrderNumber = request.PurchaseOrderNumber ?? "";
        invoice.PurchaseOrderDate = request.PurchaseOrderDate.HasValue ? DateTime.SpecifyKind(request.PurchaseOrderDate.Value, DateTimeKind.Utc) : null;
        invoice.PlaceOfSupply = request.PlaceOfSupply ?? "";
        invoice.DeliveryDate = request.DeliveryDate ?? "";
        invoice.GSTRate = request.GSTRate;
        invoice.Notes = request.Notes ?? "";
        invoice.Status = request.Status ?? invoice.Status;

        // Rebuild items
        invoice.Items.Clear();
        var sno = 1;
        foreach (var item in request.Items)
        {
            invoice.Items.Add(new InvoiceItem
            {
                InvoiceId = invoice.Id,
                SNo = sno++,
                Description = item.Description,
                SACHSN = item.SACHSN ?? "",
                Unit = item.Unit ?? "NOS",
                Qty = item.Qty,
                Rate = item.Rate,
                Amount = Math.Round(item.Qty * item.Rate, 2)
            });
        }

        CalculateGST(invoice, company, customer);

        await _invoiceRepo.UpdateAsync(invoice, ct);
        var full = await _invoiceRepo.GetByIdAsync(id, ct);
        return MapToResponse(full!);
    }

    public async Task<InvoiceResponse?> GetInvoiceByIdAsync(Guid id, CancellationToken ct = default)
    {
        var invoice = await _invoiceRepo.GetByIdAsync(id, ct);
        return invoice == null ? null : MapToResponse(invoice);
    }

    public async Task<List<InvoiceListResponse>> GetInvoicesByCompanyAsync(Guid companyId, CancellationToken ct = default)
    {
        var invoices = await _invoiceRepo.GetByCompanyAsync(companyId, ct);
        return invoices.Select(i => new InvoiceListResponse(
            i.Id, i.InvoiceNo, i.InvoiceDate,
            i.Customer?.Name ?? "", i.GrandTotal, i.Status, i.CreatedAt
        )).ToList();
    }

    public async Task DeleteInvoiceAsync(Guid id, CancellationToken ct = default)
        => await _invoiceRepo.DeleteAsync(id, ct);

    public async Task<AgentInvoicePreview> BuildPreviewAsync(CreateInvoiceRequest request, CancellationToken ct = default)
    {
        var company = await _companyRepo.GetByIdAsync(request.CompanyId, ct)
            ?? throw new KeyNotFoundException($"Company {request.CompanyId} not found");
        var customer = await _customerRepo.GetByIdAsync(request.CustomerId, ct)
            ?? throw new KeyNotFoundException($"Customer {request.CustomerId} not found");

        // Build a transient Invoice (never saved)
        var invoice = new Invoice
        {
            CompanyId = request.CompanyId,
            CustomerId = request.CustomerId,
            InvoiceDate = DateTime.SpecifyKind(request.InvoiceDate, DateTimeKind.Utc),
            GSTRate = request.GSTRate
        };

        var sno = 1;
        foreach (var item in request.Items)
        {
            invoice.Items.Add(new InvoiceItem
            {
                SNo = sno++,
                Description = item.Description,
                SACHSN = item.SACHSN ?? "",
                Unit = item.Unit ?? "NOS",
                Qty = item.Qty,
                Rate = item.Rate,
                Amount = Math.Round(item.Qty * item.Rate, 2)
            });
        }

        // Reuse the same GST logic as CreateInvoiceAsync — single source of truth
        CalculateGST(invoice, company, customer);

        var previewItems = invoice.Items
            .Select(i => new AgentInvoicePreviewItem(i.Description, i.SACHSN, i.Unit, i.Qty, i.Rate, i.Amount))
            .ToList();

        return new AgentInvoicePreview(
            company.Id,
            company.Name,
            customer.Id,
            customer.Name,
            invoice.InvoiceDate,
            invoice.GSTRate,
            invoice.SubTotal,
            invoice.CGSTRate,
            invoice.CGSTAmount,
            invoice.SGSTRate,
            invoice.SGSTAmount,
            invoice.IGSTRate,
            invoice.IGSTAmount,
            invoice.GrandTotal,
            previewItems,
            request);
    }

    public async Task<byte[]> GenerateInvoicePdfAsync(Guid id, CancellationToken ct = default)
    {
        var invoice = await _invoiceRepo.GetByIdAsync(id, ct)
            ?? throw new KeyNotFoundException($"Invoice {id} not found");
        return PdfService.GenerateInvoicePdf(invoice);
    }

    private void CalculateGST(Invoice invoice, Company company, Customer customer)
    {
        invoice.SubTotal = invoice.Items.Sum(i => i.Amount);

        bool sameState = company.StateCode == customer.StateCode;

        if (sameState)
        {
            // Intra-state: CGST + SGST (each half)
            invoice.CGSTRate = invoice.GSTRate / 2;
            invoice.SGSTRate = invoice.GSTRate / 2;
            invoice.IGSTRate = 0;
            invoice.CGSTAmount = Math.Round(invoice.SubTotal * invoice.CGSTRate / 100, 2);
            invoice.SGSTAmount = Math.Round(invoice.SubTotal * invoice.SGSTRate / 100, 2);
            invoice.IGSTAmount = 0;
        }
        else
        {
            // Inter-state: IGST (full)
            invoice.CGSTRate = 0;
            invoice.SGSTRate = 0;
            invoice.IGSTRate = invoice.GSTRate;
            invoice.CGSTAmount = 0;
            invoice.SGSTAmount = 0;
            invoice.IGSTAmount = Math.Round(invoice.SubTotal * invoice.IGSTRate / 100, 2);
        }

        invoice.GrandTotal = invoice.SubTotal + invoice.CGSTAmount + invoice.SGSTAmount + invoice.IGSTAmount;
        invoice.AmountInWords = AmountInWordsHelper.Convert(invoice.GrandTotal);
    }

    private static InvoiceResponse MapToResponse(Invoice i) => new(
        i.Id, i.CompanyId, i.CustomerId,
        i.InvoiceNo, i.InvoiceDate,
        i.PurchaseOrderNumber, i.PurchaseOrderDate,
        i.PlaceOfSupply, i.DeliveryDate,
        i.SubTotal, i.GSTRate,
        i.CGSTRate, i.CGSTAmount,
        i.SGSTRate, i.SGSTAmount,
        i.IGSTRate, i.IGSTAmount,
        i.GrandTotal, i.AmountInWords,
        i.Notes, i.Status,
        MapCompany(i.Company), MapCustomer(i.Customer),
        i.Items.Select(it => new InvoiceItemResponse(it.Id, it.SNo, it.Description, it.SACHSN, it.Unit, it.Qty, it.Rate, it.Amount)).ToList(),
        i.CreatedAt
    );

    private static CompanyResponse MapCompany(Company c) => new(
        c.Id, c.Name, c.Address, c.Phone, c.Email,
        c.GSTIN, c.PAN, c.StateCode, c.StateName,
        c.InvoicePrefix, c.NextInvoiceNumber,
        c.BankName, c.BankAccountName, c.BankAccountNo, c.BankIFSC,
        c.TermsAndConditions, c.CreatedAt);

    private static CustomerResponse MapCustomer(Customer c) => new(
        c.Id, c.CompanyId, c.Name, c.Address, c.Phone, c.Email,
        c.GSTIN, c.GSTState, c.StateCode, c.CreatedAt);
}
