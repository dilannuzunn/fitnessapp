using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SalonGirisCikisController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public SalonGirisCikisController(FitnessDbContext context)
        {
            _context = context;
        }

        [HttpGet("son-giris")]
        public IActionResult GetLast10Entries()
        {
            var list = _context.SalonGirisCikislar
                .Where(x => x.Durum == giris_durum_enum.giris)
                .Include(x => x.Kullanici)
                .OrderByDescending(x => x.GirisZamani)
                .Take(10)
                .Select(x => new
                {
                    x.KullaniciId,
                    KullaniciAdi = x.Kullanici.ad,
                    x.GirisZamani
                })
                .ToList();

            return Ok(list);
        }

        [HttpPost("giris-cikis")]
        public IActionResult GirisCikis([FromBody] GirişÇıkışRequestDto request)
        {
            // Middleware içinden kullanıcıyı al
            var kullanici = HttpContext.Items["User"] as Kullanici;

            if (kullanici == null)
                return Unauthorized("Geçersiz veya eksik token.");

            // Salon doğrulama
            var salon = _context.Salonlar.FirstOrDefault(s => s.Qr_kod == request.QrToken);
            if (salon == null)
                return NotFound("Salon bulunamadı.");

            // Son giriş/çıkış kaydı
            var lastEntry = _context.SalonGirisCikislar
                .Where(x => x.KullaniciId == kullanici.kullanici_id && x.SalonId == salon.salon_id)
                .OrderByDescending(x => x.GirisZamani)
                .FirstOrDefault();

            // GİRİŞ
            if (lastEntry == null || lastEntry.Durum == giris_durum_enum.cikis)
            {
                var newEntry = new SalonGirisCikis
                {
                    KullaniciId = kullanici.kullanici_id,
                    SalonId = salon.salon_id,
                    GirisZamani = DateTime.UtcNow,
                    Durum = giris_durum_enum.giris
                };

                _context.SalonGirisCikislar.Add(newEntry);
                _context.SaveChanges();

                return Ok(new { message = "Giriş yapıldı." });
            }

            // ÇIKIŞ
            lastEntry.CikisZamani = DateTime.UtcNow;
            lastEntry.Durum = giris_durum_enum.cikis;

            _context.SaveChanges();

            return Ok(new { message = "Çıkış yapıldı." });
        }
    }
}
