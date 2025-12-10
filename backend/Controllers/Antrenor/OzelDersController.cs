using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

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

        [HttpGet]
        public async Task<IActionResult> GetOzelDersler()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            if (user.rol != rol_tipi.antrenor)
                return Forbid("Bu işlem için antrenör olmanız gerekir.");

            int antrenorId = user.kullanici_id;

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



        [HttpGet("detay/{dersId}")]
        public async Task<IActionResult> GetOzelDersDetay(int dersId)
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            if (user.rol != rol_tipi.antrenor)
                return Forbid("Bu işlem için antrenör olmanız gerekir.");

            int antrenorId = user.kullanici_id;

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
