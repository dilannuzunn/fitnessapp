using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Helpers;
using FitnessApp.Models;

[Route("api/admin/[controller]")]
public class GrupDersController : Controller
{
    private readonly FitnessDbContext _context;

    public GrupDersController(FitnessDbContext context)
    {
        _context = context;
    }

    [HttpGet("grup-ders")]
    public async Task<IActionResult> GetAll()
    {
        var dersler = await _context.GrupDersleri
            .Include(g => g.DersGunleri)
            .ToListAsync();

        return Ok(dersler);
    }
    [AdminAuthorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] GrupDersDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);


        var yeniDers = new GrupDers
        {
            Tarih = dto.Tarih,
            Saat = dto.Saat,
            MaxKatilimci = dto.MaxKatilimci,
            Aciklama = dto.Aciklama
        };

        _context.GrupDersleri.Add(yeniDers);
        await _context.SaveChangesAsync();

        // 2) Ders günlerini ekle
        foreach (var gunDto in dto.Gunler)
        {
            var dersGun = new DersGunleri
            {
                GrupDersId = yeniDers.GrupDersId,
                Gun = gunDto.Gun,
                BaslangicSaati = gunDto.BaslangicSaati,
                BitisSaati = gunDto.BitisSaati
            };

            _context.DersGunleri.Add(dersGun);
        }

        // 3) Kaydet
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Grup dersi ve ders günleri başarıyla oluşturuldu.",
            grupDersId = yeniDers.GrupDersId,
        });
    }
}