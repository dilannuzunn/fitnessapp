// DbContext
using Microsoft.EntityFrameworkCore;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;
using fitneessapp.Models;

namespace FitnessApp.Data;

public class FitnessDbContext : DbContext
{
    public FitnessDbContext(DbContextOptions<FitnessDbContext> options) : base(options) { }

    public DbSet<Hareket> Hareketler { get; set; } = null!;
    public DbSet<Kullanici> kullanici { get; set; } = null!;
    public DbSet<AntrenorBilgi> AntrenorBilgiler { get; set; } = null!;
    public DbSet<Randevular> randevular { get; set; } = null!;

    public DbSet<Salon> Salonlar { get; set; }
    public DbSet<Paket> Paketler { get; set; }
    public DbSet<SalonGirisCikis> SalonGirisCikislar { get; set; } = null!;
    public DbSet<Abonelik> Abonelikler { get; set; } = null!;
    public DbSet<KuponLimit> KuponLimit { get; set; } = null!;

    public DbSet<Dogrulamakodlari> Dogrulamakodlari { get; set; } = null!;

    public DbSet<AntrenorCalismaGunleri> AntrenorCalismaGunleri { get; set; } = null!;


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
        base.OnModelCreating(modelBuilder);

        // 🔹 Tablo adları
        modelBuilder.Entity<Salon>().ToTable("salon");
        modelBuilder.Entity<Paket>().ToTable("paketler");

        // 🔹 İlişki: Bir salonun birden çok paketi olabilir
        modelBuilder.Entity<Paket>()
            .HasOne(p => p.salon)            // Paket -> Salon
            .WithMany(s => s.paketler)       // Salon -> Paketler
            .HasForeignKey(p => p.salon_id)  // Foreign key alanı
            .OnDelete(DeleteBehavior.Cascade); // Salon silinirse paketler de silinir (isteğe bağlı)

        // 🔹 Kolon ayarları (örnek: decimal türü için precision)
        modelBuilder.Entity<Paket>()
            .Property(p => p.fiyat)
            .HasPrecision(10, 2);
        // 🔹 SalonGirisCikis tablosu
        modelBuilder.Entity<SalonGirisCikis>()
                .ToTable("salongiriscikis")
                .HasKey(x => x.GirisId);

        // 🔹 Abonelik tablosu
        modelBuilder.Entity<Abonelik>()
                .ToTable("abonelikler")
                .HasKey(x => x.AbonelikId);

        modelBuilder.Entity<Abonelik>()
            .HasOne(a => a.Kullanici)
            .WithMany()
            .HasForeignKey(a => a.KullaniciId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Abonelik>()
            .HasOne(a => a.Paket)
            .WithMany()
            .HasForeignKey(a => a.PaketId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<KuponLimit>()
            .ToTable("kupon_limit")
            .HasKey(k => k.LimitId);
        modelBuilder.Entity<AntrenorCalismaGunleri>(entity =>
            {
                entity.ToTable("antrenorcalismagunleri");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.AntrenorId).HasColumnName("antrenor_id");
                entity.Property(e => e.Gun).HasColumnName("gun");
                entity.Property(e => e.Dolu).HasColumnName("dolu");
            });
    }
    
}
    
