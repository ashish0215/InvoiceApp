using InvoiceApp.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace InvoiceApp.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<AppUser> AppUsers => Set<AppUser>();
    public DbSet<Company> Companies => Set<Company>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Invoice> Invoices => Set<Invoice>();
    public DbSet<InvoiceItem> InvoiceItems => Set<InvoiceItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.FirstName).HasMaxLength(100).IsRequired();
            e.Property(x => x.LastName).HasMaxLength(100);
            e.Property(x => x.Email).HasMaxLength(200).IsRequired();
            e.Property(x => x.Phone).HasMaxLength(20);
            e.Property(x => x.Role).HasMaxLength(20).IsRequired();
            e.Ignore(x => x.FullName);
            e.HasIndex(x => x.Email).IsUnique();
        });

        modelBuilder.Entity<Company>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).HasMaxLength(200).IsRequired();
            e.Property(x => x.GSTIN).HasMaxLength(15);
            e.Property(x => x.PAN).HasMaxLength(10);
            e.Property(x => x.InvoicePrefix).HasMaxLength(20);
            e.HasOne(x => x.User).WithMany(u => u.Companies).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Customer>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).HasMaxLength(200).IsRequired();
            e.Property(x => x.GSTIN).HasMaxLength(15);
            e.HasOne(x => x.Company).WithMany(c => c.Customers).HasForeignKey(x => x.CompanyId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Invoice>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.InvoiceNo).HasMaxLength(50).IsRequired();
            e.Property(x => x.SubTotal).HasColumnType("decimal(18,2)");
            e.Property(x => x.CGSTAmount).HasColumnType("decimal(18,2)");
            e.Property(x => x.SGSTAmount).HasColumnType("decimal(18,2)");
            e.Property(x => x.IGSTAmount).HasColumnType("decimal(18,2)");
            e.Property(x => x.GrandTotal).HasColumnType("decimal(18,2)");
            e.Property(x => x.GSTRate).HasColumnType("decimal(5,2)");
            e.Property(x => x.CGSTRate).HasColumnType("decimal(5,2)");
            e.Property(x => x.SGSTRate).HasColumnType("decimal(5,2)");
            e.Property(x => x.IGSTRate).HasColumnType("decimal(5,2)");
            e.HasOne(x => x.Company).WithMany(c => c.Invoices).HasForeignKey(x => x.CompanyId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Customer).WithMany(c => c.Invoices).HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.Restrict);
            e.HasIndex(x => new { x.CompanyId, x.InvoiceNo }).IsUnique();
        });

        modelBuilder.Entity<InvoiceItem>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Rate).HasColumnType("decimal(18,2)");
            e.Property(x => x.Amount).HasColumnType("decimal(18,2)");
            e.Property(x => x.Qty).HasColumnType("decimal(10,2)");
            e.HasOne(x => x.Invoice).WithMany(i => i.Items).HasForeignKey(x => x.InvoiceId).OnDelete(DeleteBehavior.Cascade);
        });
    }
}
