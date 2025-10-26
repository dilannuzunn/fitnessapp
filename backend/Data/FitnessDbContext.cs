using Microsoft.EntityFrameworkCore;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Data
{
    public class FitnessDbContext : DbContext
    {
        public FitnessDbContext(DbContextOptions<FitnessDbContext> options) : base(options) { }

    public DbSet<Hareket> Hareketler { get; set; } = null!;
    public DbSet<Kullanici> kullanici { get; set; } = null!;
    public DbSet<AntrenorBilgi> AntrenorBilgiler { get; set; } = null!;
    public DbSet<Randevular> randevular { get; set; } = null!;
    public DbSet<Salon> Salonlar { get; set; } = null!;
    public DbSet<Paket> Paketler { get; set; } = null!;

        // 🔹 Bu sadece okunabilir bir alias (ayrı tablo değil)
        public IQueryable<Kullanici> Uyeler => kullanici.Where(k => k.rol == rol_tipi.uye);

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // 🔹 Kullanici tablosu yapılandırması
            modelBuilder.Entity<Kullanici>(entity =>
            {
                entity.ToTable("kullanici");

                entity.HasKey(k => k.kullanici_id);

                entity.Property(k => k.email)
                      .IsRequired()
                      .HasMaxLength(100);

                entity.Property(k => k.ad)
                      .IsRequired()
                      .HasMaxLength(50);

                entity.Property(k => k.soyad)
                      .IsRequired()
                      .HasMaxLength(50);

                entity.Property(k => k.telefon)
                      .IsRequired()
                      .HasMaxLength(20);

                entity.Property(k => k.kayit_tarihi)
                      .HasConversion(v => v.ToUniversalTime(), v => DateTime.SpecifyKind(v, DateTimeKind.Utc));

                entity.Property(k => k.cinsiyet)
                      .HasMaxLength(10);

                // Enum -> PostgreSQL enum
                entity.Property(k => k.rol)
                      .HasColumnType("rol_tipi");

                // 🔹 One-to-One: Kullanici - AntrenorBilgi
                entity.HasOne(k => k.antrenorbilgi)
                      .WithOne(a => a.kullanici)
                      .HasForeignKey<AntrenorBilgi>(a => a.antrenor_id)
                      .HasConstraintName("FK_antrenorbilgi_kullanici");
            });

            // 🔹 AntrenorBilgi
            modelBuilder.Entity<AntrenorBilgi>().ToTable("antrenorbilgi");

            // 🔹 Randevular
            modelBuilder.Entity<Randevular>()
                .HasOne(r => r.Antrenor)
                .WithMany(k => k.randevular)
                .HasForeignKey(r => r.antrenor_id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Randevular>().HasKey(r => r.randevu_id);

            // 🔹 Hareket tablosu
            modelBuilder.Entity<Hareket>(entity =>
            {
                entity.ToTable("hareketler");
                entity.HasKey(h => h.hareket_id);
                entity.Property(h => h.hareket_adi).IsRequired();
                entity.Property(h => h.zorluk_seviyesi).HasColumnType("zorluk_tipi");
            });

            // 🔹 Salon & Paketler
            modelBuilder.Entity<Salon>().ToTable("salon");
            modelBuilder.Entity<Paket>().ToTable("paketler");

            modelBuilder.Entity<Paket>()
                .HasOne(p => p.salon)
                .WithMany(s => s.paketler)
                .HasForeignKey(p => p.salon_id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Paket>()
                .Property(p => p.fiyat)
                .HasPrecision(10, 2);

            base.OnModelCreating(modelBuilder);
        }
    }
}
