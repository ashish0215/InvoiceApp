using InvoiceApp.Core.DTOs;

namespace InvoiceApp.Core.Interfaces;

public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(LoginRequest request, CancellationToken ct = default);
    Task<AdminResponse> CreateAdminAsync(CreateAdminRequest request, CancellationToken ct = default);
    Task<List<AdminResponse>> GetAllAdminsAsync(CancellationToken ct = default);
    Task DeactivateAdminAsync(Guid id, CancellationToken ct = default);
    Task SeedSuperAdminAsync();
}
