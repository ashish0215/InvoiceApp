using InvoiceApp.Core.DTOs;
using InvoiceApp.Core.Interfaces;

namespace InvoiceApp.API.Handlers;

public static class InvoiceHandlers
{
    public static async Task<IResult> GetByCompany(Guid companyId, IInvoiceService service, CancellationToken ct)
        => Results.Ok(await service.GetInvoicesByCompanyAsync(companyId, ct));

    public static async Task<IResult> GetById(Guid id, IInvoiceService service, CancellationToken ct)
    {
        var invoice = await service.GetInvoiceByIdAsync(id, ct);
        return invoice is null ? Results.NotFound() : Results.Ok(invoice);
    }

    public static async Task<IResult> Create(CreateInvoiceRequest request, IInvoiceService service, CancellationToken ct)
    {
        var invoice = await service.CreateInvoiceAsync(request, ct);
        return Results.Created($"/api/invoices/{invoice.Id}", invoice);
    }

    public static async Task<IResult> Update(Guid id, UpdateInvoiceRequest request, IInvoiceService service, CancellationToken ct)
        => Results.Ok(await service.UpdateInvoiceAsync(id, request, ct));

    public static async Task<IResult> Delete(Guid id, IInvoiceService service, CancellationToken ct)
    {
        await service.DeleteInvoiceAsync(id, ct);
        return Results.NoContent();
    }

    public static async Task<IResult> DownloadPdf(Guid id, IInvoiceService service, CancellationToken ct)
    {
        var pdf = await service.GenerateInvoicePdfAsync(id, ct);
        return Results.File(pdf, "application/pdf", $"invoice-{id}.pdf");
    }
}
