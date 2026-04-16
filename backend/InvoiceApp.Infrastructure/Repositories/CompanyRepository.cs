using InvoiceApp.Core.Entities;
using InvoiceApp.Core.Interfaces;
using InvoiceApp.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace InvoiceApp.Infrastructure.Repositories;

public class CompanyRepository : ICompanyRepository
{
    private readonly AppDbContext _db;
    public CompanyRepository(AppDbContext db) => _db = db;

    public async Task<List<Company>> GetAllAsync(CancellationToken ct = default)
        => await _db.Companies.OrderBy(c => c.Name).ToListAsync(ct);

    public async Task<List<Company>> GetAllByUserAsync(Guid userId, CancellationToken ct = default)
        => await _db.Companies.Where(c => c.UserId == userId).OrderBy(c => c.Name).ToListAsync(ct);

    public async Task<Company?> GetByIdAsync(Guid id, CancellationToken ct = default)
        => await _db.Companies.FirstOrDefaultAsync(c => c.Id == id, ct);

    public async Task<Company> CreateAsync(Company company, CancellationToken ct = default)
    {
        company.Id = Guid.NewGuid();
        company.CreatedAt = DateTime.UtcNow;
        company.UpdatedAt = DateTime.UtcNow;
        _db.Companies.Add(company);
        await _db.SaveChangesAsync(ct);
        return company;
    }

    public async Task<Company> UpdateAsync(Company company, CancellationToken ct = default)
    {
        company.UpdatedAt = DateTime.UtcNow;
        _db.Companies.Update(company);
        await _db.SaveChangesAsync(ct);
        return company;
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var company = await _db.Companies.FindAsync(new object[] { id }, ct)
            ?? throw new KeyNotFoundException($"Company {id} not found");
        _db.Companies.Remove(company);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<string> GenerateNextInvoiceNumberAsync(Guid companyId, CancellationToken ct = default)
    {
        var company = await _db.Companies.FindAsync(new object[] { companyId }, ct)
            ?? throw new KeyNotFoundException($"Company {companyId} not found");

        var now = DateTime.UtcNow;
        var month = now.Month.ToString("D2");
        // Indian financial year: Apr-Mar
        var startYear = now.Month >= 4 ? now.Year % 100 : (now.Year - 1) % 100;
        var endYear = startYear + 1;
        var financialYear = $"{startYear}-{endYear:D2}";

        var invoiceNo = $"{company.InvoicePrefix}/{month}/{financialYear}";

        company.NextInvoiceNumber++;
        company.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        return invoiceNo;
    }
}
