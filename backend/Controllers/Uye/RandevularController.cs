using FitnessApp.Data;
using FitnessApp.Models;

[ApiController]
[Route("api/uye/[controller]")]
public class RandevularController : ControllerBase
{
    private readonly FitnessDbContext _context;

    public RandevularController(FitnessDbContext context)
    {
        _context = context;
    }
    [HttpGet("randevularim")]
    public async Task<IActionResult> GetRandevularim()
    {
        var user = HttpContext.Items["User"] as Kullanici;

        if (user == null)
            return Unauthorized("Token geçersiz.");

        var now = DateTime.UtcNow;
        var randevular = await _context.randevular
            .Include(r => r.Antrenor)
            .Include(r => r.Randevuuye)
            .Where(r => r.Randevuuye.UyeId == user.kullanici_id &&
            r.bitis_zamani > now)
            .OrderByDescending(r => r.baslangic_zamani)
            .Select(r => new
            {
                RandevuId = r.randevu_id,
                AntrenorAdi = r.Antrenor != null
                    ? $"{r.Antrenor.ad} {r.Antrenor.soyad}"
                    : "Bilinmiyor",

                BaslangicZamani = r.baslangic_zamani,
                BitisZamani = r.bitis_zamani,
                Durum = r.durum.ToString(),
                RezervasyonZamani = r.olusturma_tarihi
            })
            .ToListAsync();

        return Ok(randevular);
    }


}