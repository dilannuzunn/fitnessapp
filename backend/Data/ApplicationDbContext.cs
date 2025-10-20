using Microsoft.EntityFrameworkCore;
using FitnessApp.Models;

namespace FitnessApp.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // 🔹 DbSet tanımları
        public DbSet<Salon> Salonlar { get; set; }
        public DbSet<Paket> Paketler { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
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
                .HasPrecision(10, 2); // 10 toplam hane, 2 ondalık (örnek: 99999999.99)
        }
    }
}
