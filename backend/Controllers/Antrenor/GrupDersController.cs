using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Helpers;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers.Antrenor
{
    [Route("api/antrenor/[controller]")]
    public class GrupDersController : ControllerBase
    {
        private readonly FitnessDbContext _context;
        private readonly AuthHelper _authHelper;

        public GrupDersController(FitnessDbContext context, AuthHelper authHelper)
        {
            _context = context;
            _authHelper = authHelper;

        }
    [HttpGet("grup-ders")]
public async Task<IActionResult> GetAll()
{
    var user = HttpContext.Items["User"] as Kullanici;

    if (user == null)
        return Unauthorized(new { message = "Kullanıcı doğrulanamadı." });

    if (user.rol != rol_tipi.antrenor)
        return Forbid("Bu işlem için antrenör olmalısınız.");

    // Sadece bu antrenöre ait dersleri getir
    var dersler = await _context.GrupDersleri
        .Include(g => g.DersGunleri)
        .Where(g => g.DersAntrenor.Any(da => da.AntrenorId == user.kullanici_id))
        .Select(g => new GrupDersResponseUyeDto
        {
            GrupDersId = g.GrupDersId,
            DersIsmi = g.DersIsmi,
            Tarih = g.Tarih,
            Aciklama = g.Aciklama,
            MaxKatilimci = g.MaxKatilimci,

            DersGunleri = g.DersGunleri.Select(dg => new DersGunleriDto
            {
                Gun = dg.Gun,
                BaslangicSaati = dg.BaslangicSaati,
                BitisSaati = dg.BitisSaati
            }).ToList(),

            KatilimTarihi = _context.DersKatilim
                .Where(k => k.DersId == g.GrupDersId)
                .OrderByDescending(k => k.KatilimTarihi)
                .Select(k => k.KatilimTarihi)
                .FirstOrDefault()
        })
        .ToListAsync();

    return Ok(dersler);
}

        [HttpGet("{dersId}/son-5-katilimci")]
        public async Task<IActionResult> GetDersSonBesKatilimci(int dersId)
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { message = "Kullanıcı doğrulanamadı." });

            if (user.rol != rol_tipi.antrenor)
                return Forbid("Bu işlem için antrenör olmalısınız.");

            // 1️⃣ Ders gerçekten bu antrenöre ait mi?
            bool dersAntrenoreAitMi = await _context.DersAntrenor
                .AnyAsync(x => x.DersId == dersId && x.AntrenorId == user.kullanici_id);

            if (!dersAntrenoreAitMi)
                return BadRequest(new { message = "Bu ders size ait değil." });

            var sonKatilimcilar = await _context.DersKatilim
                .Where(k => k.DersId == dersId)
                .Include(k => k.Kullanici)
                .OrderByDescending(k => k.KatilimTarihi)
                .Take(5)
                .Select(k => new
                {
                    ad = k.Kullanici.ad,
                    soyad = k.Kullanici.soyad,
                })
                .ToListAsync();

            return Ok(sonKatilimcilar);
        }
    }
}
