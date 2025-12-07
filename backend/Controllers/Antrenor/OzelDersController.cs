using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;

namespace FitnessApp.Controllers.Antrenor
{
    [Route("api/antrenor/ozelders")]
    [ApiController]
    public class OzelDersController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public OzelDersController(FitnessDbContext context)
        {
            _context = context;
        }

        // 🔹 1) Antrenöre bağlı tüm özel dersleri listele
        [HttpGet("{antrenorId}")]
        public async Task<IActionResult> GetOzelDersler(int antrenorId)
        {
            var dersler = await _context.OzelDersler
                .Join(_context.DersAntrenor,
                      d => d.Id,
                      da => da.DersId,
                      (d, da) => new { d, da })
                .Where(x => x.da.AntrenorId == antrenorId)
                .Join(_context.kullanici,
                      x => x.d.UyeId,
                      k => k.kullanici_id,
                      (x, k) => new
                      {
                          x.d.Id,
                          x.d.DersAdi,
                          UyeAdSoyad = k.ad + " " + k.soyad,
                          x.d.DersTarihi,
                          x.d.DersSaati,
                          x.d.SureDakika,
                          x.d.Hedef,
                          x.d.DersDurum
                      })
                .ToListAsync();

            return Ok(dersler);
        }

        // 🔹 2) Ders detayını görüntüle
        [HttpGet("detay/{dersId}/{antrenorId}")]
        public async Task<IActionResult> GetOzelDersDetay(int dersId, int antrenorId)
        {
            var ders = await _context.OzelDersler
                .Join(_context.DersAntrenor,
                      d => d.Id,
                      da => da.DersId,
                      (d, da) => new { d, da })
                .Where(x => x.da.AntrenorId == antrenorId && x.d.Id == dersId)
                .Join(_context.kullanici,
                      x => x.d.UyeId,
                      k => k.kullanici_id,
                      (x, k) => new
                      {
                          x.d.Id,
                          x.d.DersAdi,
                          UyeAdSoyad = k.ad + " " + k.soyad,
                          x.d.DersTarihi,
                          x.d.DersSaati,
                          x.d.SureDakika,
                          x.d.Hedef,

                          x.d.DersDurum
                      })
                .FirstOrDefaultAsync();

            if (ders == null)
                return NotFound(new { message = "Ders bulunamadı." });

            return Ok(ders);
        }
    }
}
