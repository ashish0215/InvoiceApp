using InvoiceApp.Core.DTOs;
using InvoiceApp.Core.Entities;
using InvoiceApp.Core.Interfaces;

namespace InvoiceApp.API.Handlers;

public static class CustomerHandlers
{
    public static async Task<IResult> GetByCompany(Guid companyId, ICustomerRepository repo, CancellationToken ct)
    {
        var customers = await repo.GetByCompanyAsync(companyId, ct);
        return Results.Ok(customers.Select(c => MapToResponse(c)));
    }

    public static async Task<IResult> GetById(Guid id, ICustomerRepository repo, CancellationToken ct)
    {
        var customer = await repo.GetByIdAsync(id, ct);
        return customer is null ? Results.NotFound() : Results.Ok(MapToResponse(customer));
    }

    public static async Task<IResult> Create(CreateCustomerRequest request, ICustomerRepository repo, CancellationToken ct)
    {
        var customer = new Customer
        {
            CompanyId = request.CompanyId, Name = request.Name, Address = request.Address,
            Phone = request.Phone, Email = request.Email, GSTIN = request.GSTIN,
            GSTState = request.GSTState, StateCode = request.StateCode
        };
        var created = await repo.CreateAsync(customer, ct);
        return Results.Created($"/api/customers/{created.Id}", MapToResponse(created));
    }

    public static async Task<IResult> Update(Guid id, UpdateCustomerRequest request, ICustomerRepository repo, CancellationToken ct)
    {
        var customer = await repo.GetByIdAsync(id, ct);
        if (customer is null) return Results.NotFound();

        customer.Name = request.Name; customer.Address = request.Address;
        customer.Phone = request.Phone; customer.Email = request.Email;
        customer.GSTIN = request.GSTIN; customer.GSTState = request.GSTState; customer.StateCode = request.StateCode;

        var updated = await repo.UpdateAsync(customer, ct);
        return Results.Ok(MapToResponse(updated));
    }

    public static async Task<IResult> Delete(Guid id, ICustomerRepository repo, CancellationToken ct)
    {
        await repo.DeleteAsync(id, ct);
        return Results.NoContent();
    }

    private static CustomerResponse MapToResponse(Customer c) => new(
        c.Id, c.CompanyId, c.Name, c.Address, c.Phone, c.Email,
        c.GSTIN, c.GSTState, c.StateCode, c.CreatedAt);
}
