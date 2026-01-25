
using backend.Models;
namespace FitnessApp.Data
{

    public class FitnessDbContext : DbContext
    {
        public FitnessDbContext(DbContextOptions<FitnessDbContext> options) : base(options) { }

        public DbSet<Hareket> Hareketler { get; set; } = null!;
        public DbSet<Kullanici> kullanici { get; set; } = null!;
        public DbSet<Derskatilim> Derskatilim { get; set; }
        public DbSet<AntrenorBilgi> AntrenorBilgiler { get; set; } = null!;
        public DbSet<Randevular> randevular { get; set; } = null!;
        public DbSet<HazirProgram> HazirProgramlar { get; set; }
        public DbSet<Kupon> Kuponlar { get; set; }

        public DbSet<HazirProgramHareket> HazirProgramHareketler { get; set; }
        public DbSet<Salon> Salonlar { get; set; }
        public DbSet<Paket> Paketler { get; set; }
        public DbSet<SalonGirisCikis> SalonGirisCikislar { get; set; } = null!;
        public DbSet<Abonelik> Abonelikler { get; set; } = null!;
        public DbSet<KuponLimit> KuponLimit { get; set; } = null!;

        public DbSet<Dogrulamakodlari> Dogrulamakodlari { get; set; } = null!;

        public DbSet<AntrenorCalismaGunleri> AntrenorCalismaGunleri { get; set; } = null!;

        public DbSet<Randevuuye> RandevuUye { get; set; } = null!;
        public DbSet<AntrenorMusaitlikPlanlama> AntrenorMusaitlikPlanlamalari { get; set; }


        public DbSet<DersGunleri> DersGunleri { get; set; } = null!;
        public DbSet<GrupDers> GrupDersleri { get; set; } = null!;
        public DbSet<PaketOzellik> PaketOzellikler { get; set; } = null!;
        public DbSet<PaketOzellikAtama> PaketOzellikAtama { get; set; } = null!;

        public DbSet<AntrenorUzmanlik> AntrenorUzmanlikler { get; set; } = null!;
        public DbSet<Uzmanlik> Uzmanliklar { get; set; } = null!;
        public DbSet<SalonOzellik> SalonOzellikler { get; set; } = null!;
        public DbSet<SalonOzellikRel> SalonOzellikRel { get; set; } = null!;
        public DbSet<Olcumler> Olcumler { get; set; } = null!;
        public DbSet<DersAntrenor> DersAntrenor { get; set; } = null!;

        public DbSet<Derskatilim> DersKatilim { get; set; } = null!;
        public DbSet<KullaniciProgram> KullaniciProgramlar { get; set; } = null!;
        public DbSet<HareketKategori> HareketKategoris { get; set; } = null!;
        public DbSet<Kategori> Kategoriler { get; set; } = null!;
        public DbSet<SohbetMesaj> SohbetGecmis { get; set; } = null!;
        public DbSet<Bildirim> Bildirimler { get; set; }
        public DbSet<BildirimKullanici> BildirimKullanicilar { get; set; }
        public DbSet<TelafiDersler> TelafiDersler { get; set; } = null!;
        public DbSet<AntrenorIzin> AntrenorIzin { get; set; } = null!;


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {

            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Dogrulamakodlari>()
                .ToTable("dogrulamakodlari")
                .HasKey(d => d.kod_id);

            modelBuilder.Entity<HazirProgramHareket>()
                .HasOne(hp => hp.HazirProgram)
                .WithMany(p => p.Hareketler)
                .HasForeignKey(hp => hp.ProgramId)
                .OnDelete(DeleteBehavior.Cascade);


            modelBuilder.Entity<HazirProgramHareket>()
                .HasOne(hp => hp.HazirProgram)
                .WithMany(p => p.Hareketler)
                .HasForeignKey(hp => hp.ProgramId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<HazirProgramHareket>()
                .HasOne(hp => hp.Hareket)
                .WithMany(h => h.HazirProgramlar)
                .HasForeignKey(hp => hp.HareketId)
                .OnDelete(DeleteBehavior.Cascade);

            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<Kullanici>(entity =>
            {
                entity.ToTable("kullanici");

                entity.HasOne(k => k.antrenorbilgi)
                      .WithOne(a => a.kullanici)
                      .HasForeignKey<AntrenorBilgi>(a => a.antrenor_id)
                      .HasConstraintName("FK_antrenorbilgi_kullanici");
            });

            modelBuilder.Entity<Bildirim>(entity =>
            {
                entity.ToTable("bildirimler");
                entity.HasKey(b => b.bildirim_id);
            });

            modelBuilder.Entity<BildirimKullanici>(entity =>
            {
                entity.ToTable("bildirimkullanici");
                entity.HasKey(bk => bk.bildirim_kullanici_id);
            });

            modelBuilder.Entity<HareketKategori>()
            .HasKey(kh => new { kh.HareketId, kh.KategoriId });

            modelBuilder.Entity<HareketKategori>()
                .HasOne(kh => kh.Hareket)
                .WithMany(h => h.KategoriHareketler)
                .HasForeignKey(kh => kh.HareketId);



            modelBuilder.Entity<HareketKategori>()
                .HasOne(kh => kh.Kategori)
                .WithMany(k => k.KategoriHareketler)
                .HasForeignKey(kh => kh.KategoriId);

            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Randevular>()
                .HasOne(r => r.Antrenor)
                .WithMany(k => k.randevular)
                .HasForeignKey(r => r.AntrenorId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Randevular>().HasKey(r => r.RandevuId);

            modelBuilder.Entity<Hareket>(entity =>
            {
                entity.ToTable("hareketler");
                entity.HasKey(h => h.hareket_id);
                entity.Property(h => h.hareket_adi).IsRequired();
                entity.Property(h => h.zorluk_seviyesi).HasColumnType("zorluk_tipi");
            });
            base.OnModelCreating(modelBuilder);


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

            modelBuilder.Entity<SalonGirisCikis>()
                    .ToTable("salongiriscikis")
                    .HasKey(x => x.GirisId);
modelBuilder.Entity<TelafiDersler>(entity =>
{
    entity.ToTable("telafi_dersler");
    entity.HasKey(e => e.TelafiDerslerId); // PK düzeltildi

    // 1. UyeId -> Kullanici ilişkisi
    entity.HasOne(d => d.Uye)
          .WithMany()
          .HasForeignKey(d => d.UyeId)
          .OnDelete(DeleteBehavior.Restrict); // Cascade yerine Restrict tavsiye

    // 2. DersId -> Randevular (İptal Olan Orijinal Ders)
    entity.HasOne(d => d.OrijinalDers)
          .WithMany()
          .HasForeignKey(d => d.DersId)
          .OnDelete(DeleteBehavior.Restrict);

    // 3. YeniRandevuId -> Randevular (Üyenin Seçtiği Yeni Ders)
    entity.HasOne(d => d.YeniRandevu)
          .WithMany()
          .HasForeignKey(d => d.YeniRandevuId)
          .IsRequired(false) // Nullable olmalı
          .OnDelete(DeleteBehavior.Restrict);

    // Özel karakterli sütun isimleri mapping
    entity.Property(e => e.SonKullanimSuresi).HasColumnName("son_kullanim_süresi");
    entity.Property(e => e.OlusturmaTarihi).HasColumnName("oluşturulma_zamani");
});



            modelBuilder.Entity<Abonelik>()
                    .ToTable("abonelikler")
                    .HasKey(x => x.AbonelikId);

            modelBuilder.Entity<Abonelik>()
                .HasOne(a => a.Kullanici)
                .WithMany(k => k.Abonelikler)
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
        entity.HasKey(e => e.CalismaId);
        entity.Property(e => e.CalismaId).HasColumnName("calisma_id");

        // AntrenorId'nin veritabanındaki kolon ismini açıkça belirtiyoruz
        entity.Property(e => e.AntrenorId).HasColumnName("antrenor_id");
        entity.Property(e => e.Gun).HasColumnName("gun");
        entity.Property(e => e.Dolu).HasColumnName("dolu");

        // İlişkiyi nesne üzerinden kuruyoruz
        entity.HasOne(d => d.AntrenorBilgi)
              .WithMany(p => p.AntrenorCalismaGunleri)
              .HasForeignKey(d => d.AntrenorId) // Gölge kolon oluşmasını bu satır engeller
              .OnDelete(DeleteBehavior.Cascade);
    });






            modelBuilder.Entity<Randevuuye>()
                .HasKey(ru => new { ru.RandevuId, ru.UyeId });

            modelBuilder.Entity<Randevuuye>()
                .HasOne(ru => ru.Randevu)
                .WithOne(r => r.Randevuuye)
                .HasForeignKey<Randevuuye>(ru => ru.RandevuId);

            modelBuilder.Entity<Randevuuye>()
                .HasOne(ru => ru.Uye)
                .WithMany()
                .HasForeignKey(ru => ru.UyeId);
            modelBuilder.Entity<PaketOzellikAtama>()
            .HasKey(p => new { p.paket_id, p.ozellik_id });

            modelBuilder.Entity<PaketOzellikAtama>()
                .HasOne(p => p.Paket)
                .WithMany()
                .HasForeignKey(p => p.paket_id);

            modelBuilder.Entity<PaketOzellikAtama>()
                .HasOne(p => p.Ozellik)
                .WithMany()
                .HasForeignKey(p => p.ozellik_id);
            modelBuilder.Entity<AntrenorUzmanlik>()
                .HasKey(au => new { au.AntrenorId, au.UzmanlikId });
            modelBuilder.Entity<AntrenorUzmanlik>()
        .ToTable("antrenor_uzmanlik")
        .HasKey(au => new { au.AntrenorId, au.UzmanlikId });

            modelBuilder.Entity<AntrenorUzmanlik>()
                .HasOne(au => au.AntrenorBilgi)
                .WithMany(a => a.AntrenorUzmanliklar)
                .HasForeignKey(au => au.AntrenorId)
                .HasConstraintName("FK_AntrenorUzmanlik_AntrenorBilgi")
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<AntrenorUzmanlik>()
                .HasOne(au => au.Uzmanlik)
                .WithMany(u => u.AntrenorUzmanliklar)
                .HasForeignKey(au => au.UzmanlikId)
                .HasConstraintName("FK_AntrenorUzmanlik_Uzmanlik")
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<AntrenorUzmanlik>()
                .Property(au => au.AntrenorId)
                .HasColumnName("antrenor_id");

            modelBuilder.Entity<AntrenorUzmanlik>()
                .Property(au => au.UzmanlikId)
                .HasColumnName("uzmanlik_id");


            modelBuilder.Entity<SalonOzellik>()
                .HasKey(o => o.OzellikId);

            modelBuilder.Entity<SalonOzellikRel>()
                .HasKey(r => new { r.SalonId, r.OzellikId });

            modelBuilder.Entity<SalonOzellikRel>()
                .HasOne(r => r.salon)
                .WithMany(s => s.salonOzellikleri)
                .HasForeignKey(r => r.SalonId);

            modelBuilder.Entity<SalonOzellikRel>()
                .HasOne(r => r.ozellik)
                .WithMany(o => o.salonlar)
                .HasForeignKey(r => r.OzellikId);
            modelBuilder.Entity<Olcumler>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.HasOne(e => e.Kullanici)
                  .WithMany(k => k.Olcumler)
                  .HasForeignKey(e => e.KullaniciId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.Boy).HasColumnType("numeric(10,2)");
            entity.Property(e => e.Kilo).HasColumnType("numeric(10,2)");
        });
            modelBuilder.Entity<DersAntrenor>()
            .HasKey(x => new { x.DersId, x.AntrenorId });

            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<DersAntrenor>()
            .HasOne(da => da.Antrenor)
            .WithMany(k => k.Dersler)
            .HasForeignKey(da => da.AntrenorId)
            .HasPrincipalKey(k => k.kullanici_id)
            .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<TelafiDersler>(entity =>
            {
                entity.ToTable("telafi_dersler");
                entity.HasKey(e => e.DersId);

                // 1. uye_id -> kullanici(kullanici_id) ilişkisi
                entity.HasOne(d => d.Uye)
                        .WithMany()
                        .HasForeignKey(d => d.UyeId)
                        .OnDelete(DeleteBehavior.Cascade);

                // 2. ders_id -> randevular(randevu_id) ilişkisi (İptal Olan Orijinal Ders)
                // ÖNEMLİ: Burada d.DersId değil, navigasyon property olan d.OrijinalDers kullanılmalı
                entity.HasOne(d => d.OrijinalDers)
                      .WithMany()
                      .HasForeignKey(d => d.DersId)
                      .OnDelete(DeleteBehavior.Cascade);

                // 3. yeni_randevu_id -> randevular(randevu_id) ilişkisi (Üyenin Seçtiği Yeni Ders)
                entity.HasOne(d => d.YeniRandevu)
                    .WithMany()
                    .HasForeignKey(d => d.YeniRandevuId)
                    .IsRequired(false); // BURASI KRİTİK: İlişkinin zorunlu olmadığını belirtir

                // Özel karakterli sütun ismini mapleme (PostgreSQL'deki tam isimle eşleşmeli)
                entity.Property(e => e.SonKullanimSuresi).HasColumnName("son_kullanim_süresi");
            });

        }
    }
}