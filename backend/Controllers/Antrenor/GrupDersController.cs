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
        [HttpGet("grup-ders/antrenor")]
        public async Task<IActionResult> GetAntrenorDersleri()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized();

            if (user.antrenorbilgi == null)
                return Forbid("Bu kullanıcı antrenör değil.");

            int antrenorId = user.antrenorbilgi.antrenor_id;

            var dersler = await _context.GrupDersleri
                .Where(g => g.DersAntrenor.Any(da => da.AntrenorId == antrenorId))
                .Select(g => new GrupDersResponseUyeDto
                {
                    GrupDersId = g.GrupDersId,
                    DersIsmi = g.DersIsmi!,
                    Tarih = g.Tarih,
                    Aciklama = g.Aciklama,
                    MaxKatilimci = g.MaxKatilimci,
                    DersGunleri = g.DersGunleri.Select(d => new DersGunleriDto
                    {
                        Gun = d.Gun,
                        BaslangicSaati = d.BaslangicSaati,
                        BitisSaati = d.BitisSaati
                    }).ToList(),
                    KatilimTarihi = DateTime.Now
                })
                .ToListAsync();

            return Ok(dersler);
        }



        [HttpGet("antrenor/ders-ozet")]
        public async Task<IActionResult> GetAntrenorDersOzet()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { message = "Kullanıcı doğrulanamadı." });

            if (user.rol != rol_tipi.antrenor)
                return Forbid("Bu işlem için antrenör olmalısınız.");

            var dersIds = await _context.DersAntrenor
                .Where(x => x.AntrenorId == user.kullanici_id)
                .Select(x => x.DersId)
                .ToListAsync();

            int toplamDersSayisi = dersIds.Count;

            if (toplamDersSayisi == 0)
            {
                return Ok(new
                {
                    toplamDersSayisi = 0,
                    toplamKatilimciSayisi = 0
                });
            }
            int toplamKatilimciSayisi = await _context.DersKatilim
                .Where(k => dersIds.Contains(k.DersId))
                .CountAsync();

            return Ok(new
            {
                toplamDersSayisi,
                toplamKatilimciSayisi
            });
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
