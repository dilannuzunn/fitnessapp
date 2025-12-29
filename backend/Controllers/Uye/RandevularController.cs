using FitnessApp.Data;
using FitnessApp.Models;
using FitnessApp.Dto;
using Microsoft.AspNetCore.Mvc; 
using Microsoft.EntityFrameworkCore;
using static FitnessApp.Enums.Enums;

[ApiController]
[Route("api/uye/[controller]")]
public class RandevularController : ControllerBase
{
    private readonly FitnessDbContext _context;

    public RandevularController(FitnessDbContext context)
    {
        _context = context;
    }
 [HttpGet("kalan-ozel-ders/{antrenorId}")]
public async Task<ActionResult<AntrenorKalanOzelDersDto>> GetKalanOzelDersSaati(int antrenorId)
{
    // Antrenör bilgisi çekiliyor
    var antrenorBilgi = await _context.AntrenorBilgiler
        .FirstOrDefaultAsync(a => a.antrenor_id == antrenorId);

    if (antrenorBilgi == null)
        return NotFound(new { message = "Antrenör bilgisi bulunamadı" });

    // Ay başlangıcı ve bitişi
    var ayBaslangic = new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
    var ayBitis = ayBaslangic.AddMonths(1);

    // Bu ay tamamlanmış özel derslerin toplamı (her ders 1 saat)
    var kullanilanSaat = await _context.randevular
        .Where(r => r.AntrenorId == antrenorId &&
                    r.Tur == randevu_tur_enum.ozel &&
                    r.Durum == randevu_durum_enum.onaylandi &&
                    r.BaslangicZamani >= ayBaslangic &&
                    r.BaslangicZamani < ayBitis)
        .CountAsync();

    // Kalan saat hesaplama (aylık kapasiteden kullanılan ders sayısını çıkarıyoruz)
    var kalanSaat = antrenorBilgi.aylik_uye_kapasitesi - kullanilanSaat;
    if (kalanSaat < 0) kalanSaat = 0;

    // DTO oluşturma
    var dto = new AntrenorKalanOzelDersDto
    {
        AntrenorId = antrenorBilgi.antrenor_id,
        AylikUyeKapasitesi = antrenorBilgi.aylik_uye_kapasitesi, // buradan çekiyoruz
        KullanilanSaat = kullanilanSaat,
        KalanSaat = kalanSaat
    };

    return Ok(dto);
}



    [HttpGet("randevularim")]
    public async Task<IActionResult> GetRandevularim()
    {
        var user = HttpContext.Items["User"] as Kullanici;

        if (user == null)
            return Unauthorized("Token geçersiz.");

        var now = DateTime.Now;
        var randevular = await _context.randevular
            .Include(r => r.Antrenor)
            .Include(r => r.Randevuuye)
            .Where(r => r.Randevuuye.UyeId == user.kullanici_id &&
            r.BitisZamani > now)
            .OrderByDescending(r => r.BaslangicZamani)
            .Select(r => new
            {
                RandevuId = r.RandevuId,
                AntrenorAdi = r.Antrenor != null
                    ? $"{r.Antrenor.ad} {r.Antrenor.soyad}"
                    : "Bilinmiyor",

                BaslangicZamani = r.BaslangicZamani,
                BitisZamani = r.BitisZamani,
                Durum = r.Durum.ToString(),
                RezervasyonZamani = r.OlusturmaTarihi
            })
            .ToListAsync();

        return Ok(randevular);
    }


}