using InvoiceApp.Core.Entities;
using InvoiceApp.Core.Interfaces;
using InvoiceApp.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace InvoiceApp.Infrastructure.Repositories;

public class InvoiceRepository : IInvoiceRepository
{
    private readonly AppDbContext _db;
    public InvoiceRepository(AppDbContext db) => _db = db;

    public async Task<List<Invoice>> GetByCompanyAsync(Guid companyId, CancellationToken ct = default)
        => await _db.Invoices
            .Include(i => i.Customer)
            .Where(i => i.CompanyId == companyId)
            .OrderByDescending(i => i.InvoiceDate)
            .ToListAsync(ct);

    public async Task<Invoice?> GetByIdAsync(Guid id, CancellationToken ct = default)
        => await _db.Invoices
            .Include(i => i.Company)
            .Include(i => i.Customer)
            .Include(i => i.Items.OrderBy(x => x.SNo))
            .FirstOrDefaultAsync(i => i.Id == id, ct);

    public async Task<Invoice> CreateAsync(Invoice invoice, CancellationToken ct = default)
    {
        invoice.Id = Guid.NewGuid();
        invoice.CreatedAt = DateTime.UtcNow;
        invoice.UpdatedAt = DateTime.UtcNow;
        foreach (var item in invoice.Items)
            item.Id = Guid.NewGuid();
        _db.Invoices.Add(invoice);
        await _db.SaveChangesAsync(ct);
        return invoice;
    }

    public async Task<Invoice> UpdateAsync(Invoice invoice, CancellationToken ct = default)
    {
        // Remove existing items
        var existingItems = await _db.InvoiceItems.Where(i => i.InvoiceId == invoice.Id).ToListAsync(ct);
        _db.InvoiceItems.RemoveRange(existingItems);

        invoice.UpdatedAt = DateTime.UtcNow;
        foreach (var item in invoice.Items)
            item.Id = Guid.NewGuid();
        _db.Invoices.Update(invoice);
        await _db.SaveChangesAsync(ct);
        return invoice;
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var invoice = await _db.Invoices.FindAsync(new object[] { id }, ct)
            ?? throw new KeyNotFoundException($"Invoice {id} not found");
        _db.Invoices.Remove(invoice);
        await _db.SaveChangesAsync(ct);
    }
}
