using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using FitnessApp.Dto;
using backend.Models;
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
                    KullaniciSoyadi = x.Kullanici.soyad,
                    x.GirisZamani
                })
                .ToList();

            return Ok(list);
        }

        [HttpGet("benim-kayitlarim")]
        public IActionResult GetMyEntries()
        {
            var kullanici = HttpContext.Items["User"] as Kullanici;

            if (kullanici == null)
                return Unauthorized("Geçersiz veya eksik token.");

            var list = _context.SalonGirisCikislar
                .Where(x => x.KullaniciId == kullanici.kullanici_id)
                .OrderByDescending(x => x.GirisZamani)
                .Select(x => new
                {
                    x.GirisZamani,
                    x.CikisZamani,
                    Durum = x.Durum.ToString()
                })
                .ToList();

            return Ok(list);
        }

        [HttpGet("tum-uyeler-kayitlari")]
        public IActionResult GetAllMembersEntries()
        {
            var list = _context.SalonGirisCikislar
                .Include(x => x.Kullanici)
                .Where(x => x.Kullanici.rol == rol_tipi.uye)
                .OrderByDescending(x => x.GirisZamani)
                .Select(x => new
                {
                    KullaniciAdi = x.Kullanici.ad + " " + x.Kullanici.soyad,
                    x.GirisZamani,
                    x.CikisZamani,
                    Durum = x.Durum.ToString()
                })
                .ToList();

            return Ok(list);
        }

        [HttpGet("tum-antrenorler-kayitlari")]
        public IActionResult GetAllTrainersEntries()
        {
            var list = _context.SalonGirisCikislar
                .Include(x => x.Kullanici)
                .Where(x => x.Kullanici.rol == rol_tipi.antrenor)
                .OrderByDescending(x => x.GirisZamani)
                .Select(x => new
                {
                    KullaniciAdi = x.Kullanici.ad + " " + x.Kullanici.soyad,
                    x.GirisZamani,
                    x.CikisZamani,
                    Durum = x.Durum.ToString()
                })
                .ToList();

            return Ok(list);
        }

        [HttpGet("kullanici-kayitlari/{kullaniciId}")]
        public IActionResult GetUserEntries(int kullaniciId)
        {
            var list = _context.SalonGirisCikislar
                .Where(x => x.KullaniciId == kullaniciId)
                .OrderByDescending(x => x.GirisZamani)
                .Select(x => new
                {
                    x.GirisZamani,
                    x.CikisZamani,
                    Durum = x.Durum.ToString()
                })
                .ToList();

            return Ok(list);
        }
        [HttpGet("tum-kayitlar")]
        public async Task<IActionResult> GetAllEntries()
        {
            var list = await _context.SalonGirisCikislar
                .Include(x => x.Kullanici)
                .OrderByDescending(x => x.GirisZamani)
                .Select(x => new
                {
                    x.KullaniciId,
                    KullaniciAdi = x.Kullanici.ad,
                    KullaniciSoyadi = x.Kullanici.soyad,
                    x.GirisZamani,
                    x.CikisZamani,
                    Durum = x.Durum.ToString()
                })
                .ToListAsync();

            return Ok(list);
        }

        [HttpGet("salonda-bulunanlar")]
        public async Task<IActionResult> GetCurrentlyInGym()
        {
            // O an salonda bulunanlar (giriş yapmış, çıkış yapmamış)
            var salondaBulunanlar = await _context.SalonGirisCikislar
                .Where(x => x.Durum == giris_durum_enum.giris)
                .Include(x => x.Kullanici)
                .ToListAsync();

            // Cinsiyete göre say
            var kadinSayisi = salondaBulunanlar
                .Count(x => x.Kullanici.cinsiyet == cinsiyet_enum.kadin);
            
            var erkekSayisi = salondaBulunanlar
                .Count(x => x.Kullanici.cinsiyet == cinsiyet_enum.erkek);

            var toplamSayisi = salondaBulunanlar.Count;

            // Salon kapasitesini al (ilk salonu kullan)
            var salon = await _context.Salonlar.FirstOrDefaultAsync();
            var kapasite = salon?.kapasite ?? 100;

            return Ok(new
            {
                kadinSayisi,
                erkekSayisi,
                toplamSayisi,
                kapasite
            });
        }



        [HttpPost("giris-cikis")]
        public IActionResult GirisCikis([FromBody] GirişÇıkışRequestDto request)
        {
            var kullanici = HttpContext.Items["User"] as Kullanici;

            if (kullanici == null)
                return Unauthorized("Geçersiz veya eksik token.");

            // İlk salonu kullan
            var salon = _context.Salonlar.FirstOrDefault();
            if (salon == null)
                return NotFound("Sistemde salon bulunamadı.");

            var lastEntry = _context.SalonGirisCikislar
                .Where(x => x.KullaniciId == kullanici.kullanici_id && x.SalonId == salon.salon_id)
                .OrderByDescending(x => x.GirisZamani)
                .FirstOrDefault();

            // Eğer son kayıt "giriş" durumundaysa (henüz çıkış yapmamışsa) sadece çıkış yap
            if (lastEntry != null && lastEntry.Durum == giris_durum_enum.giris)
            {
                // ÇIKIŞ
                lastEntry.CikisZamani = DateTime.Now; // ✅ DateTime.UtcNow yerine DateTime.Now
                lastEntry.Durum = giris_durum_enum.cikis;

                _context.SaveChanges();

                return Ok(new { message = "Çıkış yapıldı." });
            }

            // Eğer kayıt yok veya son kayıt "çıkış" durumundaysa yeni giriş kaydı oluştur
            if (lastEntry == null || lastEntry.Durum == giris_durum_enum.cikis)
            {
                var newEntry = new SalonGirisCikis
                {
                    KullaniciId = kullanici.kullanici_id,
                    SalonId = salon.salon_id,
                    GirisZamani = DateTime.Now,
                    Durum = giris_durum_enum.giris
                };

                _context.SalonGirisCikislar.Add(newEntry);
                _context.SaveChanges();

                return Ok(new { message = "Giriş yapıldı." });
            }

            // ÇIKIŞ
            lastEntry.CikisZamani = DateTime.Now; // ✅ DateTime.UtcNow yerine DateTime.Now
            lastEntry.Durum = giris_durum_enum.cikis;

            _context.SaveChanges();

            return Ok(new { message = "Çıkış yapıldı." });
        }
    }
}
