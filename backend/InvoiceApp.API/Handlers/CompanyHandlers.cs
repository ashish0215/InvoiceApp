using InvoiceApp.Core.DTOs;
using InvoiceApp.Core.Entities;
using InvoiceApp.Core.Interfaces;
using System.Security.Claims;

namespace InvoiceApp.API.Handlers;

public static class CompanyHandlers
{
    private static bool IsSuperAdmin(ClaimsPrincipal user)
        => user.FindFirstValue(ClaimTypes.Role) == "SuperAdmin";

    public static async Task<IResult> GetAll(ICompanyRepository repo, ClaimsPrincipal user, CancellationToken ct)
    {
        var companies = IsSuperAdmin(user)
            ? await repo.GetAllAsync(ct)
            : await repo.GetAllByUserAsync(AuthHandlers.GetUserId(user), ct);
        return Results.Ok(companies.Select(c => MapToResponse(c)));
    }

    public static async Task<IResult> GetById(Guid id, ICompanyRepository repo, ClaimsPrincipal user, CancellationToken ct)
    {
        var company = await repo.GetByIdAsync(id, ct);
        if (company is null) return Results.NotFound();
        if (!IsSuperAdmin(user) && company.UserId != AuthHandlers.GetUserId(user)) return Results.NotFound();
        return Results.Ok(MapToResponse(company));
    }

    public static async Task<IResult> Create(CreateCompanyRequest request, ICompanyRepository repo, ClaimsPrincipal user, CancellationToken ct)
    {
        var userId = AuthHandlers.GetUserId(user);
        var company = new Company
        {
            UserId = userId,
            Name = request.Name, Address = request.Address, Phone = request.Phone, Email = request.Email,
            GSTIN = request.GSTIN, PAN = request.PAN, StateCode = request.StateCode, StateName = request.StateName,
            InvoicePrefix = request.InvoicePrefix, BankName = request.BankName, BankAccountName = request.BankAccountName,
            BankAccountNo = request.BankAccountNo, BankIFSC = request.BankIFSC, TermsAndConditions = request.TermsAndConditions ?? ""
        };
        var created = await repo.CreateAsync(company, ct);
        return Results.Created($"/api/companies/{created.Id}", MapToResponse(created));
    }

    public static async Task<IResult> Update(Guid id, UpdateCompanyRequest request, ICompanyRepository repo, ClaimsPrincipal user, CancellationToken ct)
    {
        var company = await repo.GetByIdAsync(id, ct);
        if (company is null) return Results.NotFound();
        if (!IsSuperAdmin(user) && company.UserId != AuthHandlers.GetUserId(user)) return Results.NotFound();

        company.Name = request.Name; company.Address = request.Address; company.Phone = request.Phone; company.Email = request.Email;
        company.GSTIN = request.GSTIN; company.PAN = request.PAN; company.StateCode = request.StateCode; company.StateName = request.StateName;
        company.InvoicePrefix = request.InvoicePrefix; company.BankName = request.BankName; company.BankAccountName = request.BankAccountName;
        company.BankAccountNo = request.BankAccountNo; company.BankIFSC = request.BankIFSC; company.TermsAndConditions = request.TermsAndConditions ?? "";

        var updated = await repo.UpdateAsync(company, ct);
        return Results.Ok(MapToResponse(updated));
    }

    public static async Task<IResult> Delete(Guid id, ICompanyRepository repo, ClaimsPrincipal user, CancellationToken ct)
    {
        var company = await repo.GetByIdAsync(id, ct);
        if (company is null) return Results.NotFound();
        if (!IsSuperAdmin(user) && company.UserId != AuthHandlers.GetUserId(user)) return Results.NotFound();
        await repo.DeleteAsync(id, ct);
        return Results.NoContent();
    }

    private static CompanyResponse MapToResponse(Company c) => new(
        c.Id, c.Name, c.Address, c.Phone, c.Email,
        c.GSTIN, c.PAN, c.StateCode, c.StateName,
        c.InvoicePrefix, c.NextInvoiceNumber,
        c.BankName, c.BankAccountName, c.BankAccountNo, c.BankIFSC,
        c.TermsAndConditions, c.CreatedAt);
}
