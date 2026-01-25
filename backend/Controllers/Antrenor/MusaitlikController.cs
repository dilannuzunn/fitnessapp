using backend.Models;
using System.Globalization;
using FitnessApp.Data;
using backend.Dto;
using static FitnessApp.Enums.Enums;
using FitnessApp.Dto;
namespace backend.Controllers.Antrenor;

[Route("api/antrenor/[controller]")]
[ApiController]
public class MusaitlikController : ControllerBase
{
    private readonly FitnessDbContext _context;

    public MusaitlikController(FitnessDbContext context)
    {
        _context = context;
    }

  [HttpPost("musaitlik-ekle")]
    public async Task<IActionResult> MusaitlikEkle([FromBody] MusaitlikHaftalikDto dto)
    {
        // 1. Kullanıcı ve Yetki Kontrolü
        if (HttpContext.Items["User"] is not Kullanici user)
            return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

        if (user.rol != rol_tipi.antrenor)
            return Forbid("Bu işlem için antrenör olmalısınız.");

        int antrenorId = user.kullanici_id;

        // 2. OTOMATİK TARİH HESAPLAMA (Önümüzdeki Haftayı Hedefler)
        // Bugünün tarihinden sonraki ilk Pazartesi'yi bulalım (Gelecek haftanın başlangıcı)
        int bugunHangiGun = (int)DateTime.Now.DayOfWeek; // Pazar=0, Pzt=1...
        int pazarGuneKadar = bugunHangiGun == 0 ? 0 : 7 - bugunHangiGun;
        DateTime gelecekPazartesi = DateTime.Now.AddDays(pazarGuneKadar + 1).Date;

        // DTO'dan gelen gün ismine göre offset (gün farkı) belirleyelim
        int gunOffset = (dto.GunAdi?.ToLower()) switch
        {
            "pazartesi" => 0,
            "salı" => 1,
            "çarşamba" => 2,
            "perşembe" => 3,
            "cuma" => 4,
            "cumartesi" => 5,
            "pazar" => 6,
            _ => -1
        };

        if (gunOffset == -1)
            return BadRequest(new { success = false, message = "Geçersiz gün ismi girdiniz." });

        // Hedeflenen Gerçek Takvim Tarihi
        DateTime hedefTarih = gelecekPazartesi.AddDays(gunOffset);

        if (string.IsNullOrEmpty(dto.GunAdi))
            return BadRequest(new { success = false, message = "Gün adı boş olamaz." });

        // 3. Çalışma Günü Tanımı Kontrolü (VT'deki AntrenorCalismaGunleri tablosundan)
        bool calismaGunuMu = await _context.AntrenorCalismaGunleri
            .AnyAsync(cg => cg.AntrenorId == antrenorId && cg.Gun.ToLower() == dto.GunAdi.ToLower());

        if (!calismaGunuMu)
            return BadRequest(new { success = false, message = $"{dto.GunAdi} günü sizin genel çalışma takviminizde (AntrenorCalismaGunleri) yer almıyor." });

        // 4. Zaman Sıralaması ve Süre Kontrolü
        if (dto.BaslangicSaati >= dto.BitisSaati)
            return BadRequest(new { success = false, message = "Bitiş saati başlangıçtan sonra olmalıdır." });

        double toplamDakika = (dto.BitisSaati - dto.BaslangicSaati).TotalMinutes;
        if (toplamDakika < 60)
            return BadRequest(new { success = false, message = "En az 1 saatlik (60 dk) bir aralık girmelisiniz." });

        // 5. Çakışma Kontrolü (Aynı Gün ve Saat Aralığı)
        bool cakismaVarMi = await _context.AntrenorMusaitlikPlanlamalari
            .AnyAsync(p => p.AntrenorId == antrenorId &&
                           p.Tarih.Date == hedefTarih.Date &&
                           dto.BaslangicSaati < p.BitisSaati && dto.BitisSaati > p.BaslangicSaati);

        if (cakismaVarMi)
            return BadRequest(new { success = false, message = $"Önümüzdeki {dto.GunAdi} günü için bu saatlerde zaten bir planınız var." });

        // 6. Kayıt
        var yeniPlan = new AntrenorMusaitlikPlanlama
        {
            AntrenorId = antrenorId,
            Tarih = hedefTarih,
            BaslangicSaati = dto.BaslangicSaati,
            BitisSaati = dto.BitisSaati,
        };

        _context.AntrenorMusaitlikPlanlamalari.Add(yeniPlan);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            success = true,
            message = $"Önümüzdeki hafta {dto.GunAdi} ({hedefTarih:dd.MM.yyyy}) günü için programınız başarıyla eklendi."
        });
    }

    [HttpGet("haftalik-ozet-takvim")]
    public async Task<IActionResult> GetHaftalikOzetTakvim()
    {
        // 1. Tokendan kullanıcı id'sini al (Antrenör yetkisi kontrolüyle)
        if (HttpContext.Items["User"] is not Kullanici user || user.rol != rol_tipi.antrenor)
            return Unauthorized();

        var bugun = DateTime.Today;

        // 2. AYLIK KOTA HESAPLAMA
        var ayBaslangici = new DateTime(bugun.Year, bugun.Month, 1);
        var ayBitisi = ayBaslangici.AddMonths(1).AddDays(-1);

        var antrenor = await _context.AntrenorBilgiler
            .FirstOrDefaultAsync(a => a.antrenor_id == user.kullanici_id);

        if (antrenor == null) return NotFound("Antrenör bilgisi bulunamadı.");

        // Bu ay içinde onaylanmış özel derslerin sürelerini topluyoruz
        var onayliDersler = await _context.randevular
            .Where(r => r.AntrenorId == user.kullanici_id
                   && r.Tur == randevu_tur_enum.ozel
                   && r.Durum == randevu_durum_enum.onaylandi
                   && r.BaslangicZamani >= ayBaslangici
                   && r.BaslangicZamani <= ayBitisi)
            .ToListAsync();

        double harcananSaat = onayliDersler.Sum(r => (r.BitisZamani - r.BaslangicZamani).TotalHours);
        int toplamKota = antrenor.aylik_uye_kapasitesi;

        // 3. HAFTALIK PROGRAM VE DERS SAYISI HESAPLAMA
        // Yarından itibaren önümüzdeki 7 günü kapsayan aralık
        var takvimBaslangic = bugun.AddDays(1);
        var takvimBitis = takvimBaslangic.AddDays(7);

        // Antrenörün izinli olduğu günleri al
        var izinler = await _context.AntrenorIzin
            .Where(i => i.AntrenorId == user.kullanici_id &&
                        i.BaslangicTarihi.Date < takvimBitis &&
                        i.BitisTarihi.Date >= takvimBaslangic)
            .ToListAsync();

        var musaitlikSlotlari = await _context.AntrenorMusaitlikPlanlamalari
            .Where(s => s.AntrenorId == user.kullanici_id
                   && s.Tarih >= takvimBaslangic
                   && s.Tarih < takvimBitis)
            .ToListAsync();

        // İzinli olunan günlerdeki slotları filtrele
        var filtrelenmişSlotlar = musaitlikSlotlari
            .Where(s => !izinler.Any(i => s.Tarih.Date >= i.BaslangicTarihi.Date && s.Tarih.Date <= i.BitisTarihi.Date))
            .OrderBy(s => s.Tarih)
            .ThenBy(s => s.BaslangicSaati)
            .ToList();

        // Önümüzdeki 7 günde açılmış (ve izinli olunmayan) toplam ders sayısı
        int haftalikAcilanDersSayisi = filtrelenmişSlotlar.Count;

        // Slotları günlere göre gruplayarak listeliyoruz
        var haftalikTakvim = filtrelenmişSlotlar
            .GroupBy(s => s.Tarih.Date)
            .Select(g => new FitnessApp.Dto.GunlukPlanDto
            {
                Tarih = g.Key,
                GunAdi = g.Key.ToString("dddd", new System.Globalization.CultureInfo("tr-TR")),
                Slotlar = g.Select(s => new FitnessApp.Dto.SlotDto
                {
                    Id = s.Id, // Müsaitlik ID'sini ekle
                    Baslangic = s.BaslangicSaati,
                    Bitis = s.BitisSaati,
                    DoluMu = false // Müsaitlik slotları henüz dolu değil
                }).ToList()
            }).ToList();

        return Ok(new AntrenorHaftalikProgramDto
        {
            ToplamKotaSaat = toplamKota,
            HarcananSaat = Math.Round(harcananSaat, 2),
            KalanSaat = Math.Round(toplamKota - harcananSaat, 2),
            HaftalikDersSayisi = haftalikAcilanDersSayisi,
            HaftalikTakvim = haftalikTakvim
        });
    }

  [HttpGet("calisma-gunleri")]
    public async Task<IActionResult> GetCalismaGunleri()
    {
        // 1. Kullanıcı ve Yetki Kontrolü
        if (HttpContext.Items["User"] is not Kullanici user || user.rol != rol_tipi.antrenor)
            return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı veya antrenör değilsiniz." });

        int antrenorId = user.kullanici_id;

        // 2. Antrenörün Kayıtlı Çalışma Günlerini Getir
        var kayıtlıCalismaGunleri = await _context.AntrenorCalismaGunleri
            .Where(cg => cg.AntrenorId == antrenorId)
            .ToListAsync();

        if (!kayıtlıCalismaGunleri.Any())
            return Ok(new { success = true, message = "Hiçbir çalışma günü tanımlanmamış.", gunler = new List<object>() });

        // 3. Önümüzdeki 7 Günlük İzinleri Kontrol Et
        var bugun = DateTime.Today;
        var birHaftaSona = bugun.AddDays(7);

        var izinler = await _context.AntrenorIzin
            .Where(i => i.AntrenorId == antrenorId &&
                       i.BitisTarihi >= bugun &&
                       i.BaslangicTarihi <= birHaftaSona)
            .ToListAsync();

        // İzinli olunan gün adlarını belirle
        var izinliGunAdlari = new HashSet<string>();
        foreach (var izin in izinler)
        {
            for (var d = izin.BaslangicTarihi.Date; d <= izin.BitisTarihi.Date; d = d.AddDays(1))
            {
                if (d >= bugun && d <= birHaftaSona)
                {
                    izinliGunAdlari.Add(GetTurkceGunAdi(d.DayOfWeek));
                }
            }
        }

        // 4. İzinli Günleri Listeden Çıkar ve Sırala
        var filtrelenmisGunler = kayıtlıCalismaGunleri
            .Where(cg => !izinliGunAdlari.Contains(cg.Gun)) // İzinli günleri ele
            .OrderBy(cg => GetGunSirasi(cg.Gun))
            .Select(cg => new
            {
                cg.Gun,
            })
            .ToList();

        return Ok(new { success = true, gunler = filtrelenmisGunler });
    }

    [HttpDelete("musaitlik-sil/{id}")]
    public async Task<IActionResult> MusaitlikSil(int id)
    {
        try
        {
            // 1. Kullanıcı ve Yetki Kontrolü
            if (HttpContext.Items["User"] is not Kullanici user)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            if (user.rol != rol_tipi.antrenor)
                return Forbid("Bu işlem için antrenör olmalısınız.");

            int antrenorId = user.kullanici_id;

            // 2. Müsaitlik kaydını bul
            var musaitlikPlani = await _context.AntrenorMusaitlikPlanlamalari
                .FirstOrDefaultAsync(p => p.Id == id && p.AntrenorId == antrenorId);

            if (musaitlikPlani == null)
                return NotFound(new { 
                    success = false, 
                    message = $"Müsaitlik kaydı bulunamadı (ID: {id}, AntrenorID: {antrenorId})" 
                });

            // 3. Bu müsaitlik saatinde alınmış randevuları bul ve iptal et
            var ilgiliRandevular = await _context.randevular
                .Where(r => r.AntrenorId == antrenorId &&
                           r.BaslangicZamani.Date == musaitlikPlani.Tarih.Date &&
                           r.BaslangicZamani.TimeOfDay >= musaitlikPlani.BaslangicSaati &&
                           r.BaslangicZamani.TimeOfDay < musaitlikPlani.BitisSaati)
                .ToListAsync();

            // İptal edilebilir randevuları işaretle
            int iptalEdilen = 0;
            if (ilgiliRandevular.Any())
            {
                foreach (var randevu in ilgiliRandevular)
                {
                    // Sadece "Beklemede" veya "Onaylandı" durumundaki randevuları iptal et
                    if (randevu.Durum == randevu_durum_enum.beklemede || 
                        randevu.Durum == randevu_durum_enum.onaylandi)
                    {
                        randevu.Durum = randevu_durum_enum.iptal;
                        iptalEdilen++;
                    }
                }
            }

            // 4. Müsaitlik kaydını sil
            _context.AntrenorMusaitlikPlanlamalari.Remove(musaitlikPlani);
            
            // Tüm değişiklikleri kaydet (randevu durumu değişiklikleri ve müsaitlik silme)
            await _context.SaveChangesAsync();

            return Ok(new
            {
                success = true,
                message = $"Müsaitlik başarıyla silindi.",
                iptalEdilenRandevuSayisi = iptalEdilen,
                detay = iptalEdilen > 0 
                    ? $"{iptalEdilen} adet randevu iptal edildi."
                    : "Bu saatte yapılacak randevu yoktu."
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new 
            { 
                success = false, 
                message = $"Silme işleminde hata: {ex.Message}",
                innerException = ex.InnerException?.Message
            });
        }
    }

    // Günleri sıralamak için yardımcı metod
    private static int GetGunSirasi(string gun)
    {
        return gun switch
        {
            "Pazartesi" => 1,
            "Salı" => 2,
            "Çarşamba" => 3,
            "Perşembe" => 4,
            "Cuma" => 5,
            "Cumartesi" => 6,
            "Pazar" => 7,
            _ => 8
        };
    }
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