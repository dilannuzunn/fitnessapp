using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers.Antrenor
{
    [Route("api/antrenor/[controller]")]
    [ApiController]
    public class OzelDersController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public OzelDersController(FitnessDbContext context)
        {
            _context = context;
        }
        [HttpGet("ozel-derslerim")]
        public async Task<IActionResult> GetOzelDerslerim()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized("Token geçersiz.");

            var antrenorId = user.kullanici_id;

            var query = await _context.randevular
                .Where(r => r.AntrenorId == antrenorId)
                .Include(r => r.Antrenor)
                .Include(r => r.Randevuuye)
                    .ThenInclude(ru => ru.Uye)
                .ToListAsync();

            var result = query.Select(r => new
            {
                RandevuId = r.RandevuId,
                Baslangic = r.BaslangicZamani,
                Bitis = r.BitisZamani,
                Antrenor = $"{user.ad} {user.soyad}",
                Uye = r.Randevuuye?.Uye != null
                        ? $"{r.Randevuuye.Uye.ad} {r.Randevuuye.Uye.soyad}"
                        : null,
                Durum = r.Durum
            });

            return Ok(result);
        }
        [HttpGet("planlanmis")]
        public async Task<IActionResult> GetPlanlanmisOzelDerslerim()
        {
            var user = HttpContext.Items["User"] as Kullanici;
            if (user == null)
                return Unauthorized("Token geçersiz.");

            int antrenorId = user.kullanici_id;

            var list = await _context.randevular
                .Where(r =>
                    r.AntrenorId == antrenorId &&
                    r.Durum == randevu_durum_enum.beklemede)
                .Include(r => r.Randevuuye).ThenInclude(ru => ru.Uye)
                .ToListAsync();

            var result = list.Select(r => new
            {
                RandevuId = r.RandevuId,
                Baslangic = r.BaslangicZamani,
                Bitis = r.BitisZamani,
                Antrenor = $"{user.ad} {user.soyad}",
                Uye = r.Randevuuye?.Uye != null
                    ? $"{r.Randevuuye.Uye.ad} {r.Randevuuye.Uye.soyad}"
                    : null,
                Durum = r.Durum
            });

            return Ok(result);
        }

        [HttpGet("tamamlanan")]
        public async Task<IActionResult> GetTamamlananOzelDerslerim()
        {
            var user = HttpContext.Items["User"] as Kullanici;
            if (user == null)
                return Unauthorized("Token geçersiz.");

            int antrenorId = user.kullanici_id;

            var list = await _context.randevular
                .Where(r =>
                    r.AntrenorId == antrenorId &&
                    r.Durum == randevu_durum_enum.onaylandi)
                .Include(r => r.Randevuuye).ThenInclude(ru => ru.Uye)
                .ToListAsync();

            var result = list.Select(r => new
            {
                RandevuId = r.RandevuId,
                Baslangic = r.BaslangicZamani,
                Bitis = r.BitisZamani,
                Antrenor = $"{user.ad} {user.soyad}",
                Uye = r.Randevuuye?.Uye != null
                    ? $"{r.Randevuuye.Uye.ad} {r.Randevuuye.Uye.soyad}"
                    : null,
                Durum = r.Durum
            });

            return Ok(result);
        }



    
    }
}
