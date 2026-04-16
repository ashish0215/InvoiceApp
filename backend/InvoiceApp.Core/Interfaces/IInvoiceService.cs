using InvoiceApp.Core.DTOs;

namespace InvoiceApp.Core.Interfaces;

public interface IInvoiceService
{
    Task<InvoiceResponse> CreateInvoiceAsync(CreateInvoiceRequest request, CancellationToken ct = default);
    Task<InvoiceResponse> UpdateInvoiceAsync(Guid id, UpdateInvoiceRequest request, CancellationToken ct = default);
    Task<InvoiceResponse?> GetInvoiceByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<InvoiceListResponse>> GetInvoicesByCompanyAsync(Guid companyId, CancellationToken ct = default);
    Task DeleteInvoiceAsync(Guid id, CancellationToken ct = default);
    Task<byte[]> GenerateInvoicePdfAsync(Guid id, CancellationToken ct = default);

    /// <summary>
    /// Computes invoice totals and GST split WITHOUT persisting to the database.
    /// Used by the AI agent to build an invoice preview for the user to confirm.
    /// </summary>
    Task<AgentInvoicePreview> BuildPreviewAsync(CreateInvoiceRequest request, CancellationToken ct = default);
}
