using FitnessApp.Data;
using FitnessApp.Dto;
using backend.Models;
using static FitnessApp.Enums.Enums;

[ApiController]
[Route("api/uye/[controller]")]
public class AbonelikDetaylariController : ControllerBase
{
    private readonly FitnessDbContext _context;

    public AbonelikDetaylariController(FitnessDbContext context)
    {
        _context = context;
    }

    [HttpGet("abonelik-detay")]
    public async Task<IActionResult> GetAbonelikDetay()
    {
        // TokenAuthMiddleware'in koyduğu kullanıcı
        var user = HttpContext.Items["User"] as Kullanici;

        if (user == null)
            return Unauthorized("Geçersiz veya eksik token.");

        // Aktif abonelik
        var abonelik = await _context.Abonelikler
            .AsNoTracking()
            .Include(a => a.Paket)
            .Where(a => a.KullaniciId == user.kullanici_id &&
                        a.durum == abonelik_durum_enum.aktif)
            .OrderByDescending(a => a.BitisTarihi)
            .FirstOrDefaultAsync();

        if (abonelik == null)
            return Ok(new { Mesaj = "Aktif abonelik bulunamadı." });

        // Paket özellikleri
        var ozellikler = await _context.PaketOzellikAtama
            .AsNoTracking()
            .Where(x => x.paket_id == abonelik.PaketId)
            .Include(x => x.Ozellik)
            .Select(x => x.Ozellik.OzellikAdi)
            .ToListAsync();

        int kalanGun = (abonelik.BitisTarihi.Date - DateTime.Now.Date).Days;
        if (kalanGun < 0) kalanGun = 0;

        var dto = new UyeAbonelikDetayDto
        {
            Ad = user.ad,
            Soyad = user.soyad,
            GelmeSayisi = user.gelme_sayisi,

            PaketAdi = abonelik.Paket.paket_adi,
            PaketDetayi = abonelik.Paket.paket_detayi,
            Fiyat = abonelik.Paket.fiyat,
            PaketSuresiGun = abonelik.Paket.sure_gun,

            Baslangic = abonelik.BaslangicTarihi,
            Bitis = abonelik.BitisTarihi,
            KalanGun = kalanGun,
            Durum = abonelik.durum.ToString(),

            Ozellikler = ozellikler,
            
            // Paket'ten özel ders saatini al
            AylikOzelDersSaati = abonelik.Paket.ozel_ders_hakki > 0 ? abonelik.Paket.ozel_ders_hakki : null
        };

        return Ok(dto);
    }
    [HttpGet("paketler")]
    public async Task<ActionResult<IEnumerable<object>>> GetPaketler()
    {
        var paketler = await _context.Paketler
            .Include(p => p.salon)
            .Select(p => new
            {
                p.paket_adi,
                p.paket_detayi,
                p.fiyat,
                p.sure_gun,
                populer = p.PopulerMi,
                ozel_ders_hakki = p.ozel_ders_hakki,
                Ozellikler = _context.PaketOzellikAtama
                    .Where(pa => pa.paket_id == p.paket_id)
                    .Include(pa => pa.Ozellik)
                    .Select(pa => pa.Ozellik.OzellikAdi)
                    .ToList()
            })
            .ToListAsync();

        return Ok(paketler);
    }
}
