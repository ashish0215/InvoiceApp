using InvoiceApp.API.Handlers;
using InvoiceApp.Core.Interfaces;
using InvoiceApp.Infrastructure.Data;
using InvoiceApp.Infrastructure.Repositories;
using InvoiceApp.Infrastructure.Services;
using InvoiceApp.Infrastructure.Services.Agent;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Database
var connectionString = Environment.GetEnvironmentVariable("DATABASE_URL")
    ?? builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

// Repositories
builder.Services.AddScoped<ICompanyRepository, CompanyRepository>();
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
builder.Services.AddScoped<IInvoiceRepository, InvoiceRepository>();

// Services
builder.Services.AddScoped<IInvoiceService, InvoiceService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IInvoiceAgentService, InvoiceAgentService>();

// JWT Authentication
var jwtKey = builder.Configuration["Jwt:Key"] ?? "InvoiceAppSuperSecretKey2026!@#$%^&*()_+";
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "InvoiceApp",
            ValidAudience = builder.Configuration["Jwt:Audience"] ?? "InvoiceApp",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });
builder.Services.AddAuthorization();

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

var app = builder.Build();

// Middleware
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Auto-migrate + seed SuperAdmin
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();
    var authService = scope.ServiceProvider.GetRequiredService<IAuthService>();
    await authService.SeedSuperAdminAsync();
}

// --- ROUTES ---

// Auth (public)
var auth = app.MapGroup("/api/auth").WithTags("Auth");
auth.MapPost("/login", AuthHandlers.Login);
auth.MapPost("/admin", AuthHandlers.CreateAdmin).RequireAuthorization();
auth.MapGet("/admins", AuthHandlers.GetAllAdmins).RequireAuthorization();
auth.MapPut("/admin/{id:guid}/toggle", AuthHandlers.ToggleAdmin).RequireAuthorization();
auth.MapGet("/overview", AdminOverviewHandler.GetOverview).RequireAuthorization();

// Companies (protected)
var companies = app.MapGroup("/api/companies").WithTags("Companies").RequireAuthorization();
companies.MapGet("/", CompanyHandlers.GetAll);
companies.MapGet("/{id:guid}", CompanyHandlers.GetById);
companies.MapPost("/", CompanyHandlers.Create);
companies.MapPut("/{id:guid}", CompanyHandlers.Update);
companies.MapDelete("/{id:guid}", CompanyHandlers.Delete);

// Customers (protected)
var customers = app.MapGroup("/api/customers").WithTags("Customers").RequireAuthorization();
customers.MapGet("/company/{companyId:guid}", CustomerHandlers.GetByCompany);
customers.MapGet("/{id:guid}", CustomerHandlers.GetById);
customers.MapPost("/", CustomerHandlers.Create);
customers.MapPut("/{id:guid}", CustomerHandlers.Update);
customers.MapDelete("/{id:guid}", CustomerHandlers.Delete);

// Invoices (protected)
var invoices = app.MapGroup("/api/invoices").WithTags("Invoices").RequireAuthorization();
invoices.MapGet("/company/{companyId:guid}", InvoiceHandlers.GetByCompany);
invoices.MapGet("/{id:guid}", InvoiceHandlers.GetById);
invoices.MapPost("/", InvoiceHandlers.Create);
invoices.MapPut("/{id:guid}", InvoiceHandlers.Update);
invoices.MapDelete("/{id:guid}", InvoiceHandlers.Delete);
invoices.MapGet("/{id:guid}/pdf", InvoiceHandlers.DownloadPdf);

// AI Agent (protected)
var agent = app.MapGroup("/api/agent").WithTags("Agent").RequireAuthorization();
agent.MapPost("/chat", AgentHandler.Chat);

app.Run();
