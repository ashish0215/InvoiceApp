using InvoiceApp.Core.Entities;

namespace InvoiceApp.Core.Interfaces;

public interface ICompanyRepository
{
    Task<List<Company>> GetAllAsync(CancellationToken ct = default);
    Task<List<Company>> GetAllByUserAsync(Guid userId, CancellationToken ct = default);
    Task<Company?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<Company> CreateAsync(Company company, CancellationToken ct = default);
    Task<Company> UpdateAsync(Company company, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<string> GenerateNextInvoiceNumberAsync(Guid companyId, CancellationToken ct = default);
}
