using Microsoft.AspNetCore.Mvc;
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

        // 🔹 Her kullanıcının son giriş kaydı
        [HttpGet("son-giris")]
        public IActionResult GetLast10Entries()
        {
            var last10Entries = _context.SalonGirisCikislar
                .Where(x => x.Durum == Enums.Enums.giris_durum_enum.giris)
                .OrderByDescending(x => x.GirisZamani)
                .Take(10)
                .ToList();

            return Ok(last10Entries);
        }

        [HttpPost("giris-cikis")]
        public IActionResult GirisCikis([FromBody] GirişÇıkışRequestDto request)
        {
            var salon = _context.Salonlar.FirstOrDefault(s => s.Qr_kod == request.QrToken);
            if (salon == null)
                return NotFound("Salon bulunamadı.");

            // 2️⃣ Kullanıcının son giriş kaydını al
            var lastEntry = _context.SalonGirisCikislar
                .Where(x => x.KullaniciId == request.KullaniciId && x.SalonId == salon.salon_id)
                .OrderByDescending(x => x.GirisZamani)
                .FirstOrDefault();

            if (lastEntry == null || lastEntry.Durum == giris_durum_enum.cikis)
            {
                // Kullanıcı giriş yapıyor
                var newEntry = new SalonGirisCikis
                {
                    KullaniciId = request.KullaniciId,
                    SalonId = salon.salon_id,
                    GirisZamani = DateTime.UtcNow,
                    Durum = giris_durum_enum.giris
                };
                _context.SalonGirisCikislar.Add(newEntry);
                _context.SaveChanges();
                return Ok(new { message = "Giriş yapıldı." });
            }
            else
            {
                // Kullanıcı çıkış yapıyor
                lastEntry.CikisZamani = DateTime.UtcNow;
                lastEntry.Durum = giris_durum_enum.cikis;
                _context.SaveChanges();
                return Ok(new { message = "Çıkış yapıldı." });
            }
        }
    }
}
    