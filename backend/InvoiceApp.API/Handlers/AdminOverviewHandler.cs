using InvoiceApp.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace InvoiceApp.API.Handlers;

public static class AdminOverviewHandler
{
    public static async Task<IResult> GetOverview(AppDbContext db, ClaimsPrincipal user, CancellationToken ct)
    {
        if (user.FindFirstValue(ClaimTypes.Role) != "SuperAdmin")
            return Results.Forbid();

        var admins = await db.AppUsers
            .OrderBy(u => u.FirstName)
            .Select(u => new
            {
                u.Id,
                Name = u.FirstName + " " + u.LastName,
                u.Email,
                u.Phone,
                u.Role,
                u.IsActive,
                Companies = db.Companies
                    .Where(c => c.UserId == u.Id)
                    .Select(c => new
                    {
                        c.Id,
                        c.Name,
                        c.GSTIN,
                        InvoiceCount = db.Invoices.Count(i => i.CompanyId == c.Id),
                        TotalRevenue = db.Invoices.Where(i => i.CompanyId == c.Id).Sum(i => i.GrandTotal),
                        DraftCount = db.Invoices.Count(i => i.CompanyId == c.Id && i.Status == "Draft"),
                        SentCount = db.Invoices.Count(i => i.CompanyId == c.Id && i.Status == "Sent"),
                        PaidCount = db.Invoices.Count(i => i.CompanyId == c.Id && i.Status == "Paid"),
                    }).ToList(),
                TotalInvoices = db.Invoices.Count(i => db.Companies.Any(c => c.Id == i.CompanyId && c.UserId == u.Id)),
                TotalRevenue = db.Invoices
                    .Where(i => db.Companies.Any(c => c.Id == i.CompanyId && c.UserId == u.Id))
                    .Sum(i => i.GrandTotal)
            })
            .ToListAsync(ct);

        return Results.Ok(admins);
    }
}
