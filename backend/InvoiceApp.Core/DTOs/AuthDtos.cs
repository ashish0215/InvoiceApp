namespace InvoiceApp.Core.DTOs;

public record LoginRequest(string Email, string Password);

public record LoginResponse(string Token, string Name, string Email, string Role);

public record CreateAdminRequest(string FirstName, string LastName, string Email, string Phone, string Password);

public record AdminResponse(Guid Id, string FirstName, string LastName, string Email, string Phone, string Role, bool IsActive, DateTime CreatedAt);
