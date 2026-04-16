using InvoiceApp.Core.Entities;

namespace InvoiceApp.Core.Interfaces;

public interface IInvoiceRepository
{
    Task<List<Invoice>> GetByCompanyAsync(Guid companyId, CancellationToken ct = default);
    Task<Invoice?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<Invoice> CreateAsync(Invoice invoice, CancellationToken ct = default);
    Task<Invoice> UpdateAsync(Invoice invoice, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
