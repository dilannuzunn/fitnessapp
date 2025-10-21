// DbContext
using Microsoft.EntityFrameworkCore;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Data;

public class FitnessDbContext : DbContext
{
    public FitnessDbContext(DbContextOptions<FitnessDbContext> options) : base(options) { }

    public DbSet<Hareket> Hareketler { get; set; } = null!;
    public DbSet<Kullanici> kullanici { get; set; } = null!;
    public DbSet<AntrenorBilgi> AntrenorBilgiler { get; set; } = null!;
    public DbSet<Randevular> randevular { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {

        modelBuilder.Entity<Kullanici>(entity =>
        {
            entity.ToTable("kullanici");

            entity.HasOne(k => k.antrenorbilgi)
                  .WithOne(a => a.kullanici)
                  .HasForeignKey<AntrenorBilgi>(a => a.antrenor_id)
                  .HasConstraintName("FK_antrenorbilgi_kullanici");
        });
        
        modelBuilder.Entity<Kullanici>()
        .Property(e => e.kayit_tarihi)
        .HasConversion(v => v.ToUniversalTime(), v => DateTime.SpecifyKind(v, DateTimeKind.Utc));

        modelBuilder.Entity<AntrenorBilgi>().ToTable("antrenorbilgi");

        modelBuilder.Entity<Randevular>()
            .HasOne(r => r.Antrenor)
            .WithMany(k => k.randevular)
            .HasForeignKey(r => r.antrenor_id)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Randevular>().HasKey(r => r.randevu_id);

        modelBuilder.Entity<Hareket>(entity =>
        {
            entity.ToTable("hareketler");
            entity.HasKey(h => h.hareket_id);
            entity.Property(h => h.hareket_adi).IsRequired();
            entity.Property(h => h.zorluk_seviyesi).HasColumnType("zorluk_tipi");
        });
    }
}
