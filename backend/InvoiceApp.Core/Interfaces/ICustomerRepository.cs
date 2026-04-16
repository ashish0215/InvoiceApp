using InvoiceApp.Core.Entities;

namespace InvoiceApp.Core.Interfaces;

public interface ICustomerRepository
{
    Task<List<Customer>> GetByCompanyAsync(Guid companyId, CancellationToken ct = default);
    Task<Customer?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<Customer> CreateAsync(Customer customer, CancellationToken ct = default);
    Task<Customer> UpdateAsync(Customer customer, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
