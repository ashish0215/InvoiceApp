using InvoiceApp.Core.DTOs;
using InvoiceApp.Core.Entities;
using InvoiceApp.Core.Interfaces;
using InvoiceApp.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace InvoiceApp.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public AuthService(AppDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    public async Task<LoginResponse?> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var user = await _db.AppUsers.FirstOrDefaultAsync(u => u.Email == request.Email.ToLower() && u.IsActive, ct);
        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        var token = GenerateJwtToken(user);
        return new LoginResponse(token, user.FullName, user.Email, user.Role);
    }

    public async Task<AdminResponse> CreateAdminAsync(CreateAdminRequest request, CancellationToken ct = default)
    {
        var exists = await _db.AppUsers.AnyAsync(u => u.Email == request.Email.ToLower(), ct);
        if (exists)
            throw new InvalidOperationException($"User with email '{request.Email}' already exists");

        var user = new AppUser
        {
            Id = Guid.NewGuid(),
            FirstName = request.FirstName,
            LastName = request.LastName,
            Email = request.Email.ToLower(),
            Phone = request.Phone ?? "",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = "Admin",
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _db.AppUsers.Add(user);
        await _db.SaveChangesAsync(ct);

        return new AdminResponse(user.Id, user.FirstName, user.LastName, user.Email, user.Phone, user.Role, user.IsActive, user.CreatedAt);
    }

    public async Task<List<AdminResponse>> GetAllAdminsAsync(CancellationToken ct = default)
    {
        return await _db.AppUsers
            .OrderBy(u => u.FirstName)
            .Select(u => new AdminResponse(u.Id, u.FirstName, u.LastName, u.Email, u.Phone, u.Role, u.IsActive, u.CreatedAt))
            .ToListAsync(ct);
    }

    public async Task DeactivateAdminAsync(Guid id, CancellationToken ct = default)
    {
        var user = await _db.AppUsers.FindAsync(new object[] { id }, ct)
            ?? throw new KeyNotFoundException($"User {id} not found");
        if (user.Role == "SuperAdmin")
            throw new InvalidOperationException("Cannot deactivate SuperAdmin");
        user.IsActive = !user.IsActive;
        await _db.SaveChangesAsync(ct);
    }

    public async Task SeedSuperAdminAsync()
    {
        if (await _db.AppUsers.AnyAsync(u => u.Role == "SuperAdmin"))
            return;

        var superAdmin = new AppUser
        {
            Id = Guid.NewGuid(),
            FirstName = "Ashish",
            LastName = "Kumar",
            Email = "ashishkumar.kumar1502@gmail.com",
            Phone = "",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("@November27"),
            Role = "SuperAdmin",
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _db.AppUsers.Add(superAdmin);
        await _db.SaveChangesAsync();
    }

    private string GenerateJwtToken(AppUser user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
            _config["Jwt:Key"] ?? "InvoiceAppSuperSecretKey2026!@#$%^&*()_+"));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role)
        };

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"] ?? "InvoiceApp",
            audience: _config["Jwt:Audience"] ?? "InvoiceApp",
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
