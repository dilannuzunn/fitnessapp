using backend.Models;
using FitnessApp.Data;
using static FitnessApp.Enums.Enums;
namespace backend.Controllers.uye;

[Route("api/uye/[controller]")]
[ApiController]
public class MusaitlikController : ControllerBase
{
    private readonly FitnessDbContext _context;

    public MusaitlikController(FitnessDbContext context)
    {
        _context = context;
    }

    [HttpPost("randevu-talep-et")]
    public async Task<IActionResult> RandevuTalepEt([FromBody] int musaitlikId)
    {
        // 1. Kullanıcı Kontrolü
        if (HttpContext.Items["User"] is not Kullanici user)
            return Unauthorized();

        var bugun = DateTime.Today;

        // 2. Abonelik ve Paket Kontrolü
        var abonelik = await _context.Abonelikler
            .Include(a => a.Paket)
            .Where(a => a.KullaniciId == user.kullanici_id && a.durum == abonelik_durum_enum.aktif)
            .FirstOrDefaultAsync();

        if (abonelik == null || abonelik.Paket == null)
            return BadRequest("Özel ders alabilmek için aktif bir aboneliğiniz ve tanımlı bir paketiniz olmalıdır.");

        // Paketteki toplam özel ders hakkı 
        int aylikToplamLimit = abonelik.Paket.ozel_ders_hakki;
        int haftalikLimit = aylikToplamLimit / 4;

        // 3. Abonelik Ayı ve Haftalık Başlangıç Tarihlerini Hesapla
        int toplamAyFarki = ((bugun.Year - abonelik.BaslangicTarihi.Year) * 12) + bugun.Month - abonelik.BitisTarihi.Month;
        var mevcutAbonelikAyBaslangici = abonelik.BaslangicTarihi.AddMonths(toplamAyFarki);
        if (mevcutAbonelikAyBaslangici > bugun) mevcutAbonelikAyBaslangici = mevcutAbonelikAyBaslangici.AddMonths(-1);

        // Takvim haftasının başlangıcı (Pazartesi)
        var buHaftaBaslangic = bugun.AddDays(-(int)(bugun.DayOfWeek == DayOfWeek.Sunday ? 6 : (int)bugun.DayOfWeek - 1));

        // 4. Mevcut Randevu Kullanımını Sorgula
        var kullaniciRandevulari = _context.randevular
            .Where(r => _context.RandevuUye.Any(ru => ru.RandevuId == r.RandevuId && ru.UyeId == user.kullanici_id)
                        && r.Tur == randevu_tur_enum.ozel
                        && r.Durum != randevu_durum_enum.iptal);

        int buAykiToplam = await kullaniciRandevulari.CountAsync(r => r.BaslangicZamani >= mevcutAbonelikAyBaslangici);
        int buHaftakiToplam = await kullaniciRandevulari.CountAsync(r => r.BitisZamani >= buHaftaBaslangic);

        // 5. Limit Doğrulaması
        if (buAykiToplam >= aylikToplamLimit)
            return BadRequest($"Aylık özel ders limitinize ({aylikToplamLimit}) ulaştınız.");

        if (buHaftakiToplam >= haftalikLimit)
            return BadRequest($"Bu haftalık limitiniz ({haftalikLimit}) doldu. Gelecek hafta tekrar randevu alabilirsiniz.");

        // 6. Antrenör Müsaitlik Slotu Kontrolü [cite: 135]
        var slot = await _context.AntrenorMusaitlikPlanlamalari
            .FirstOrDefaultAsync(s => s.Id == musaitlikId);

        if (slot == null) return NotFound("Seçilen saat dilimi bulunamadı.");
        if (slot.DoluMu) return BadRequest("Bu saat dilimi zaten dolu.");

        // 7. Randevu Kayıt İşlemi (Transaction)
        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            var yeniRandevu = new Randevular
            {
                AntrenorId = slot.AntrenorId,
                BaslangicZamani = slot.Tarih.Date.Add(slot.BaslangicSaati),
                BitisZamani = slot.Tarih.Date.Add(slot.BitisSaati),
                Durum = randevu_durum_enum.beklemede, // Onay bekliyor [cite: 9]
                Tur = randevu_tur_enum.ozel,
                OlusturmaTarihi = DateTime.Now
            };

            _context.randevular.Add(yeniRandevu);
            await _context.SaveChangesAsync();

            _context.RandevuUye.Add(new Randevuuye { RandevuId = yeniRandevu.RandevuId, UyeId = user.kullanici_id });

            slot.DoluMu = true;

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return Ok(new
            {
                message = "Randevu talebi oluşturuldu.",
                kalanHaftalik = haftalikLimit - buHaftakiToplam - 1,
                kalanAylik = aylikToplamLimit - buAykiToplam - 1
            });
        }
        catch (Exception)
        {
            await transaction.RollbackAsync();
            return StatusCode(500, "İşlem sırasında bir hata oluştu.");
        }
    }
    [HttpGet("gun-bazli-musait/{antrenorId}")]
    public async Task<IActionResult> GetOnlyAvailableSlots(int antrenorId, [FromQuery] List<string> gunler)
    {
        var bugun = DateTime.Today; // 19 Ocak 2026

        // 1. Hedef aralığı belirle (Yarından önümüzdeki ilk Pazar'a kadar)
        int gunSayisi = ((int)DayOfWeek.Sunday - (int)bugun.DayOfWeek + 7) % 7;
        if (gunSayisi == 0) gunSayisi = 7;

        var aralikBaslangic = bugun.AddDays(1);
        var aralikBitis = bugun.AddDays(gunSayisi);

        // 2. Antrenörün ilgili tarihlerdeki MÜSAİT slotlarını ve izinlerini çek
        // 'DoluMu == false' filtresiyle sadece boş saatleri alıyoruz
        var musaitSlotlar = await _context.AntrenorMusaitlikPlanlamalari
            .Where(s => s.AntrenorId == antrenorId
                   && s.Tarih >= aralikBaslangic
                   && s.Tarih <= aralikBitis
                   && !s.DoluMu) // Sadece boş olanlar
            .ToListAsync();

        // İzin tablosundan antrenörün izinli olduğu tarihleri çekiyoruz
        var izinler = await _context.AntrenorIzin
            .Where(i => i.AntrenorId == antrenorId
                   && i.BaslangicTarihi.Date <= aralikBitis
                   && i.BitisTarihi.Date >= aralikBaslangic)
            .ToListAsync();

        // 3. Filtreleme: Seçilen Günler + İzin Kontrolü
        var kultur = new System.Globalization.CultureInfo("tr-TR");

        var sonuc = musaitSlotlar
            .Where(s =>
                // Gün ismi sorgusu
                gunler.Contains(s.Tarih.ToString("dddd", kultur), StringComparer.OrdinalIgnoreCase) &&
                // Antrenör o gün izinli değilse göster
                !izinler.Any(i => s.Tarih.Date >= i.BaslangicTarihi.Date && s.Tarih.Date <= i.BitisTarihi.Date)
            )
            .OrderBy(s => s.Tarih)
            .ThenBy(s => s.BaslangicSaati)
            .GroupBy(s => s.Tarih.Date)
            .Select(g => new
            {
                Tarih = g.Key.ToString("dd.MM.yyyy"),
                GunAdi = g.Key.ToString("dddd", kultur),
                Slotlar = g.Select(s => new
                {
                    MusaitlikId = s.Id,
                    SaatAraligi = $"{s.BaslangicSaati:hh\\:mm} - {s.BitisSaati:hh\\:mm}"
                }).ToList()
            })
            .ToList();

        return Ok(sonuc);
    }
}
