using InvoiceApp.Core.DTOs;
using InvoiceApp.Core.Interfaces;
using System.Security.Claims;

namespace InvoiceApp.API.Handlers;

public static class AuthHandlers
{
    public static async Task<IResult> Login(LoginRequest request, IAuthService authService, CancellationToken ct)
    {
        var result = await authService.LoginAsync(request, ct);
        return result is null
            ? Results.Unauthorized()
            : Results.Ok(result);
    }

    public static async Task<IResult> CreateAdmin(CreateAdminRequest request, IAuthService authService, ClaimsPrincipal user, CancellationToken ct)
    {
        if (user.FindFirstValue(ClaimTypes.Role) != "SuperAdmin")
            return Results.Forbid();

        try
        {
            var admin = await authService.CreateAdminAsync(request, ct);
            return Results.Created($"/api/auth/admin/{admin.Id}", admin);
        }
        catch (InvalidOperationException ex)
        {
            return Results.Conflict(new { error = ex.Message });
        }
    }

    public static async Task<IResult> GetAllAdmins(IAuthService authService, ClaimsPrincipal user, CancellationToken ct)
    {
        if (user.FindFirstValue(ClaimTypes.Role) != "SuperAdmin")
            return Results.Forbid();

        return Results.Ok(await authService.GetAllAdminsAsync(ct));
    }

    public static async Task<IResult> ToggleAdmin(Guid id, IAuthService authService, ClaimsPrincipal user, CancellationToken ct)
    {
        if (user.FindFirstValue(ClaimTypes.Role) != "SuperAdmin")
            return Results.Forbid();

        await authService.DeactivateAdminAsync(id, ct);
        return Results.Ok(new { message = "Admin status toggled" });
    }

    // Helper to get current user ID from JWT
    public static Guid GetUserId(ClaimsPrincipal user)
        => Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
}
