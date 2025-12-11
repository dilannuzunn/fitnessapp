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