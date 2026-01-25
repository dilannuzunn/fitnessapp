
using backend.Dto;
using backend.Models;
using FitnessApp.Data;
using System.Globalization;
using static FitnessApp.Enums.Enums;

namespace backend.Controllers.uye
{
    [Route("api/uye/[controller]")]
    [ApiController]
    public class MusaitlikController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public MusaitlikController(FitnessDbContext context)
        {
            _context = context;
        }

        [HttpGet("gun-bazli-bos-saatler/{antrenorId}")]
        public async Task<IActionResult> GetBosSaatler(int antrenorId, [FromQuery] List<string> gunler)
        {
            var bugun = DateTime.Today;
            var kultur = new CultureInfo("tr-TR");
            var aralikBitis = bugun.AddDays(7);

            if (gunler == null || !gunler.Any())
                return BadRequest("Lütfen en az bir gün seçiniz.");

            // 1. Verileri Çek
            var planlananAraliklar = await _context.AntrenorMusaitlikPlanlamalari
                .Where(s => s.AntrenorId == antrenorId && s.Tarih >= bugun && s.Tarih <= aralikBitis)
                .ToListAsync();

            var mevcutRandevular = await _context.randevular
                .Where(r => r.AntrenorId == antrenorId && r.Durum != randevu_durum_enum.iptal
                       && r.BaslangicZamani >= bugun && r.BaslangicZamani <= aralikBitis.AddDays(1))
                .ToListAsync();

            var izinler = await _context.AntrenorIzin
                .Where(i => i.AntrenorId == antrenorId && i.BaslangicTarihi.Date <= aralikBitis)
                .ToListAsync();

            var sonuc = new List<object>();

            for (int i = 0; i < 7; i++)
            {
                var kontrolTarihi = bugun.AddDays(i);
                string gunAdi = kontrolTarihi.ToString("dddd", kultur);

                bool gunIstendiMi = gunler.Any(g => string.Compare(g.Trim(), gunAdi, kultur,
                    CompareOptions.IgnoreCase | CompareOptions.IgnoreNonSpace) == 0);

                if (!gunIstendiMi) continue;

                // İzin Kontrolü
                if (izinler.Any(iz => kontrolTarihi.Date >= iz.BaslangicTarihi.Date && kontrolTarihi.Date <= iz.BitisTarihi.Date))
                {
                    sonuc.Add(new { Tarih = kontrolTarihi.ToString("dd.MM.yyyy"), GunAdi = gunAdi, Durum = "Izinli", Mesaj = "Antrenör izinli.", Slotlar = new List<object>() });
                    continue;
                }

                var oGunkuAraliklar = planlananAraliklar.Where(s => s.Tarih.Date == kontrolTarihi.Date).ToList();
                if (!oGunkuAraliklar.Any())
                {
                    sonuc.Add(new { Tarih = kontrolTarihi.ToString("dd.MM.yyyy"), GunAdi = gunAdi, Durum = "ProgramYok", Mesaj = "Program girilmemiş.", Slotlar = new List<object>() });
                    continue;
                }

                // --- SAAT PARÇALAMA VE DOLULUK KONTROLÜ ---
                var tumAltSlotlar = new List<object>();

                foreach (var aralik in oGunkuAraliklar)
                {
                    // Örn: 09:00'dan 17:00'ye kadar 1'er saat ekleyerek ilerle
                    var baslangic = aralik.BaslangicSaati;
                    while (baslangic < aralik.BitisSaati)
                    {
                        var bitis = baslangic.Add(TimeSpan.FromHours(1));

                        // Bu 1 saatlik dilimde randevu var mı?
                        bool doluMu = mevcutRandevular.Any(r =>
                            r.BaslangicZamani.Date == kontrolTarihi.Date &&
                            ((baslangic >= r.BaslangicZamani.TimeOfDay && baslangic < r.BitisZamani.TimeOfDay) ||
                             (bitis > r.BaslangicZamani.TimeOfDay && bitis <= r.BitisZamani.TimeOfDay)));

                        tumAltSlotlar.Add(new
                        {
                            MusaitlikId = aralik.Id, // Hangi ana aralığa ait olduğu
                            Saat = $"{baslangic:hh\\:mm}",
                            BitisSaati = $"{bitis:hh\\:mm}",
                            DoluMu = doluMu // Frontend'de doluysa kırmızı/pasif yapabilirsin
                        });

                        baslangic = bitis;
                    }
                }

                // Eğer en az bir tane boş (DoluMu == false) slot varsa durum "Musait" olur
                bool herhangiBirBosVarMi = tumAltSlotlar.Any(s => !(bool)((dynamic)s).DoluMu);

                sonuc.Add(new
                {
                    Tarih = kontrolTarihi.ToString("dd.MM.yyyy"),
                    GunAdi = gunAdi,
                    Durum = herhangiBirBosVarMi ? "Musait" : "Dolu",
                    Mesaj = herhangiBirBosVarMi ? null : "Tüm saatler dolu.",
                    Slotlar = tumAltSlotlar // Tüm slotları gönderiyoruz, dolu/boş ayrımını içindeki flag ile yapacak
                });
            }

            return Ok(sonuc);
        }


        [HttpPost("toplu-talep-olustur")]
        public async Task<IActionResult> TopluTalepOlustur([FromBody] TopluRandevuTalepDto dto)
        {
            if (HttpContext.Items["User"] is not Kullanici user) return Unauthorized();

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                foreach (var secim in dto.SecilenSaatler)
                {
                    var anaAralik = await _context.AntrenorMusaitlikPlanlamalari
                        .FirstOrDefaultAsync(s => s.Id == secim.MusaitlikId);

                    if (anaAralik == null) continue;

                    DateTime randevuBaslangic = anaAralik.Tarih.Date.Add(secim.BaslangicSaati);
                    DateTime randevuBitis = randevuBaslangic.AddHours(1);

                    // --- KRİTİK ÇAKIŞMA KONTROLÜ ---
                    // Aynı antrenörün, aynı saat diliminde, iptal edilmemiş bir randevusu var mı?
                    bool dolumu = await _context.randevular
                        .AnyAsync(r => r.AntrenorId == anaAralik.AntrenorId &&
                                       r.Durum != randevu_durum_enum.iptal &&
                                       ((randevuBaslangic >= r.BaslangicZamani && randevuBaslangic < r.BitisZamani) ||
                                        (randevuBitis > r.BaslangicZamani && randevuBitis <= r.BitisZamani)));

                    if (dolumu)
                    {
                        await transaction.RollbackAsync();
                        return BadRequest($"{randevuBaslangic:HH:mm} saati az önce başka bir üye tarafından rezerve edildi.");
                    }
                    // ------------------------------

                    var yeniRandevu = new Randevular
                    {
                        AntrenorId = anaAralik.AntrenorId,
                        BaslangicZamani = randevuBaslangic,
                        BitisZamani = randevuBitis,
                        Durum = randevu_durum_enum.beklemede,
                        Tur = randevu_tur_enum.ozel,
                        OlusturmaTarihi = DateTime.Now
                    };

                    _context.randevular.Add(yeniRandevu);
                    await _context.SaveChangesAsync(); // Randevu ID'sini almak için gerekli

                    // RandevuUye kaydını oluştur
                    _context.RandevuUye.Add(new Randevuuye 
                    { 
                        RandevuId = yeniRandevu.RandevuId, 
                        UyeId = user.kullanici_id 
                    });
                    
                    await _context.SaveChangesAsync();
                }

                await transaction.CommitAsync(); // Tüm işlemler başarılıysa onayla

                return Ok(new { success = true, message = "Randevularınız başarıyla oluşturuldu." });
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, "Bir hata oluştu, lütfen tekrar deneyin.");
            }
        }

        [HttpGet("kalan-ozel-ders-hakki")]
        public async Task<IActionResult> GetKalanOzelDersHakki()
        {
            // Kullanıcı kontrolü
            if (HttpContext.Items["User"] is not Kullanici user)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            // Aktif abonelik ve paketi getir
            var abonelik = await _context.Abonelikler
                .Include(a => a.Paket)
                .FirstOrDefaultAsync(a => a.KullaniciId == user.kullanici_id && a.durum == abonelik_durum_enum.aktif);

            if (abonelik == null || abonelik.Paket == null)
                return Ok(new { success = true, toplamHak = 0, kullanilan = 0, kalanHak = 0, mesaj = "Aktif paket bulunmuyor." });

            // Toplam hak
            int toplamHak = abonelik.Paket.ozel_ders_hakki;

            // Bu ay içinde iptal edilmeyenleri say
            var ayinBaslangici = new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
            var ayinBitisi = ayinBaslangici.AddMonths(1).AddDays(-1);

            int kullanilan = await _context.RandevuUye
                .Where(ru => ru.UyeId == user.kullanici_id &&
                            ru.Randevu != null &&
                            ru.Randevu.Durum != randevu_durum_enum.iptal &&
                            ru.Randevu.Durum != randevu_durum_enum.iptal_antrenor_izinli &&
                            ru.Randevu.BaslangicZamani >= ayinBaslangici &&
                            ru.Randevu.BaslangicZamani <= ayinBitisi)
                .CountAsync();

            int kalanHak = toplamHak - kullanilan;

            return Ok(new 
            { 
                success = true, 
                toplamHak = toplamHak, 
                kullanilan = kullanilan, 
                kalanHak = kalanHak,
                paketAdi = abonelik.Paket.paket_adi
            });
        }

   [HttpGet("antrenor-dersi-detay/{antrenorId}")]
public async Task<IActionResult> GetAntrenorDersiDetay(int antrenorId)
{
    // 1. Kullanıcı Kontrolü
    if (HttpContext.Items["User"] is not Kullanici user)
        return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

    // 2. Antrenör Bilgilerini Getir
    var antrenor = await _context.kullanici
        .Include(k => k.antrenorbilgi!)
            .ThenInclude(ab => ab.AntrenorCalismaGunleri)
        .FirstOrDefaultAsync(k => k.kullanici_id == antrenorId);

    if (antrenor == null || antrenor.antrenorbilgi == null)
        return NotFound(new { success = false, message = "Antrenör bulunamadı." });

    // 3. Abonelik Kontrolü
    var abonelik = await _context.Abonelikler
        .Include(a => a.Paket)
        .FirstOrDefaultAsync(a => a.KullaniciId == user.kullanici_id && a.durum == abonelik_durum_enum.aktif);

    if (abonelik == null || abonelik.Paket == null)
        return Ok(new { success = true, mesaj = "Aktif paket bulunmuyor." });

    // 4. Tarih Aralığı Hesaplama (Kota için Ay, İzin için Hafta)
    var bugun = DateTime.Today;
    var ayinBaslangici = new DateTime(bugun.Year, bugun.Month, 1);
    var ayinBitisi = ayinBaslangici.AddMonths(1).AddDays(-1);
    var birHaftaSona = bugun.AddDays(7);

    // 5. Kullanılan Ders ve Saat Bilgileri
    int kullanilan = await _context.RandevuUye
        .CountAsync(ru => ru.UyeId == user.kullanici_id && 
                         ru.Randevu!.AntrenorId == antrenorId &&
                         ru.Randevu.Durum != randevu_durum_enum.iptal &&
                         ru.Randevu.BaslangicZamani >= ayinBaslangici &&
                         ru.Randevu.BaslangicZamani <= ayinBitisi);

    double kullanılanSaat = await _context.randevular
        .Where(r => r.AntrenorId == antrenorId && 
                   r.Durum != randevu_durum_enum.iptal &&
                   r.BaslangicZamani >= ayinBaslangici &&
                   r.BaslangicZamani <= ayinBitisi)
        .SumAsync(r => (r.BitisZamani - r.BaslangicZamani).TotalHours);

    // 6. İZİN KONTROLÜ (Kritik Nokta: Önümüzdeki 7 günü tara)
    var izinler = await _context.AntrenorIzin
        .Where(i => i.AntrenorId == antrenorId &&
                   i.BitisTarihi >= bugun && 
                   i.BaslangicTarihi <= birHaftaSona)
        .ToListAsync();

    var izinliGunAdlari = new HashSet<string>();
    foreach (var izin in izinler)
    {
        // İznin başlangıcı ile bitişi arasındaki her günü kontrol et
        for (var d = izin.BaslangicTarihi.Date; d <= izin.BitisTarihi.Date; d = d.AddDays(1))
        {
            // Sadece önümüzdeki 7 gün içindeki izinli günleri topla
            if (d >= bugun && d <= birHaftaSona)
            {
                izinliGunAdlari.Add(GetTurkceGunAdi(d.DayOfWeek));
            }
        }
    }

    // 7. Çalışma Günlerinden İzinli Günleri Çıkar
    var calismaGunleri = antrenor.antrenorbilgi.AntrenorCalismaGunleri
        .Select(cg => cg.Gun)
        .Where(gun => !izinliGunAdlari.Contains(gun)) // Eğer bu hafta o gün izinliyse listeden at
        .ToList();

    return Ok(new
    {
        success = true,
        antrenorAdi = $"{antrenor.ad} {antrenor.soyad}",
        aylikDersHakki = abonelik.Paket.ozel_ders_hakki,
        haftalikDersHakki = abonelik.Paket.ozel_ders_hakki / 4,
        kullanılanDers = kullanilan,
        kalanDersHakki = abonelik.Paket.ozel_ders_hakki - kullanilan,
        antrenorAylikSaatKotasi = antrenor.antrenorbilgi.aylik_uye_kapasitesi,
        antrenorKullanılanSaat = Math.Round(kullanılanSaat, 2),
        antrenorKalanSaat = Math.Round(antrenor.antrenorbilgi.aylik_uye_kapasitesi - kullanılanSaat, 2),
        calismaGunleri = calismaGunleri // İstediğin formatta List<string> döner
    });
}

// Yardımcı metod
private string GetTurkceGunAdi(DayOfWeek day) => day switch
{
    DayOfWeek.Monday => "Pazartesi",
    DayOfWeek.Tuesday => "Salı",
    DayOfWeek.Wednesday => "Çarşamba",
    DayOfWeek.Thursday => "Perşembe",
    DayOfWeek.Friday => "Cuma",
    DayOfWeek.Saturday => "Cumartesi",
    DayOfWeek.Sunday => "Pazar",
    _ => ""
};
        }
    }
