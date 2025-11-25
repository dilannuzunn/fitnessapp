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

            return Ok(last10Entries);
        }


        [HttpPost("giris-cikis")]
        public IActionResult GirisCikis([FromBody] GirişÇıkışRequestDto request)
        {
            // Salon doğrulama
            var salon = _context.Salonlar.FirstOrDefault(s => s.Qr_kod == request.QrToken);
            if (salon == null)
                return NotFound("Salon bulunamadı.");

            // Kullanıcıyı token ile bulma
            var kullanici = _context.kullanici
                .FirstOrDefault(x => x.token == request.KullaniciToken);
            if (kullanici == null)
                return NotFound("Kullanıcı bulunamadı.");

            // Son giriş/çıkış kaydını çekme
            var lastEntry = _context.SalonGirisCikislar
                .Where(x => x.KullaniciId == kullanici.kullanici_id && x.SalonId == salon.salon_id)
                .OrderByDescending(x => x.GirisZamani)
                .FirstOrDefault();

            // Giriş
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
            else
            {
                // Çıkış
                lastEntry.CikisZamani = DateTime.UtcNow;
                lastEntry.Durum = giris_durum_enum.cikis;
                _context.SaveChanges();

                return Ok(new { message = "Çıkış yapıldı." });
            }
        }


    }
}
    