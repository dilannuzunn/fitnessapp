using fitnessApp.Models;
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

        // 1) Antrenör çalışma günleri alınır
        var calismaGunleri = await _context.AntrenorCalismaGunleri
            .Where(a => a.AntrenorId == dto.AntrenorId && a.Dolu == false)
            .Select(a => a.Gun)
            .ToListAsync();

        // 2) Ders günleri kontrol edilir
        foreach (var gunDto in dto.Gunler)
        {
            if (!calismaGunleri.Contains(gunDto.Gun))
            {
                return BadRequest(new
                {
                    message = $"Antrenör bu gün çalışmıyor: {gunDto.Gun}"
                });
            }
        }

        // 3) Aynı gün + saat çakışması kontrolü (opsiyonel fakat önerilir)
        foreach (var gunDto in dto.Gunler)
        {
            bool cakisma = await _context.DersGunleri
                .Include(d => d.GrupDers)
                .AnyAsync(d =>
                    d.Gun == gunDto.Gun &&
                    d.GrupDers.DersAntrenor.Any(a => a.AntrenorId == dto.AntrenorId) &&
                    (
                        (gunDto.BaslangicSaati >= d.BaslangicSaati && gunDto.BaslangicSaati < d.BitisSaati) ||
                        (gunDto.BitisSaati > d.BaslangicSaati && gunDto.BitisSaati <= d.BitisSaati)
                    )
                );

            if (cakisma)
            {
                return BadRequest(new
                {
                    message = $"{gunDto.Gun} günü için antrenörün bu saat aralığında başka dersi var."
                });
            }
        }

        // 4) Grup dersi oluştur
        var yeniDers = new GrupDers
        {
            Tarih = dto.Tarih,
            Saat = dto.Saat,
            MaxKatilimci = dto.MaxKatilimci,
            Aciklama = dto.Aciklama
        };

        _context.GrupDersleri.Add(yeniDers);
        await _context.SaveChangesAsync();

        // 5) Antrenör bağla
        var dersAntrenor = new DersAntrenor
        {
            DersId = yeniDers.GrupDersId,
            AntrenorId = dto.AntrenorId
        };

        _context.DersAntrenor.Add(dersAntrenor);
        await _context.SaveChangesAsync();

        // 6) Ders günlerini ekle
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

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Grup dersi başarıyla oluşturuldu.",
            grupDersId = yeniDers.GrupDersId
        });


    }
}