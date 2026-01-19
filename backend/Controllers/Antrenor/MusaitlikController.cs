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

    [HttpPost("ekle")]
    public async Task<IActionResult> MusaitlikEkle([FromBody] MusaitlikEkleDto dto)
    {
        // 1. Kullanıcı ve Yetki Kontrolü
        if (HttpContext.Items["User"] is not Kullanici user)
            return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

        if (user.rol != rol_tipi.antrenor)
            return Forbid("Bu işlem için antrenör olmalısınız.");

        int antrenorId = user.kullanici_id;


        // 2. Zaman Sıralaması Kontrolü (Bitiş başlangıçtan önce olamaz)
        if (dto.BaslangicSaati >= dto.BitisSaati)
        {
            return BadRequest(new
            {
                success = false,
                message = "Bitiş saati, başlangıç saatinden sonra olmalıdır. (Örn: 11:00 - 13:00)"
            });
        }

        // 3. Süre Kontrolü (Tam 1 saat / 60 dakika olma zorunluluğu)
        double toplamDakika = (dto.BitisSaati - dto.BaslangicSaati).TotalMinutes;
        if (toplamDakika != 60)
        {
            return BadRequest(new
            {
                success = false,
                message = $"Ders süresi tam 1 saat olmalıdır."
            });
        }


        // 4. Hafta Kısıtlaması (İçinde bulunulan haftaya ekleme yapılamaz)
        DateTime suAn = DateTime.Now;
        int gunFarki = ((int)dto.Tarih.DayOfWeek - (int)DayOfWeek.Monday + 7) % 7;
        DateTime hedefPazartesi = dto.Tarih.AddDays(-gunFarki).Date;

        if (suAn.Date >= hedefPazartesi)
        {
            return BadRequest(new
            {
                success = false,
                message = "İçinde bulunulan haftaya yeni kayıt eklenemez. Lütfen gelecek haftalar için planlama yapın."
            });
        }

        // 5. Çalışma Günü Tanımı Kontrolü
        string gunAdi = dto.Tarih.ToString("dddd", new CultureInfo("tr-TR"));
        bool calismaGunuMu = await _context.AntrenorCalismaGunleri
            .AnyAsync(cg => cg.AntrenorId == antrenorId && cg.Gun == gunAdi);

        if (!calismaGunuMu)
            return BadRequest(new { success = false, message = $"{dto.Tarih:dd.MM.yyyy} ({gunAdi}) günü çalışma takviminizde yer almıyor." });

        // 6. Aylık Kapasite Kontrolü
        var antrenorBilgi = user.antrenorbilgi;
        if (antrenorBilgi == null)
            return BadRequest(new { success = false, message = "Antrenör kapasite bilgisine ulaşılamadı." });

        var mevcutToplamDakika = await _context.AntrenorMusaitlikPlanlamalari
            .Where(p => p.AntrenorId == antrenorId && p.Tarih.Month == dto.Tarih.Month && p.Tarih.Year == dto.Tarih.Year)
            .SumAsync(p => (p.BitisSaati - p.BaslangicSaati).TotalMinutes);

        if ((mevcutToplamDakika + toplamDakika) / 60 > antrenorBilgi.aylik_uye_kapasitesi)
            return BadRequest(new { success = false, message = $"Aylık {antrenorBilgi.aylik_uye_kapasitesi} saatlik kotanız dolmak üzere." });

        // 7. Çakışma Kontrolü (Aynı saatte başka ders var mı?)
        bool cakismaVarMi = await _context.AntrenorMusaitlikPlanlamalari
            .AnyAsync(p => p.AntrenorId == antrenorId &&
                           p.Tarih.Date == dto.Tarih.Date &&
                           dto.BaslangicSaati < p.BitisSaati && dto.BitisSaati > p.BaslangicSaati);

        if (cakismaVarMi)
            return BadRequest(new { success = false, message = "Bu saat aralığında zaten bir planınız mevcut." });

        // 8. Kayıt
        var yeniPlan = new AntrenorMusaitlikPlanlama
        {
            AntrenorId = antrenorId,
            Tarih = dto.Tarih.Date,
            BaslangicSaati = dto.BaslangicSaati,
            BitisSaati = dto.BitisSaati,
            DoluMu = false
        };

        _context.AntrenorMusaitlikPlanlamalari.Add(yeniPlan);
        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = "1 saatlik müsaitlik başarıyla eklendi.", id = yeniPlan.Id });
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
            .Select(g => new GunlukPlanDto
            {
                Tarih = g.Key,
                GunAdi = g.Key.ToString("dddd", new System.Globalization.CultureInfo("tr-TR")),
                Slotlar = g.Select(s => new SlotDto
                {
                    Baslangic = s.BaslangicSaati,
                    Bitis = s.BitisSaati,
                    DoluMu = s.DoluMu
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


}