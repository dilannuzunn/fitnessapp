using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Models;
using FitnessApp.Dto;
using FitnessApp.Data;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UyeController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public UyeController(FitnessDbContext context)
        {
            _context = context;
        }

        // ✅ TÜM ÜYELERİ GETİR
        [HttpGet("liste")]
        public async Task<IActionResult> GetUyeler()
        {
            var uyeler = await _context.kullanici
                .Where(k => k.rol == rol_tipi.uye)
                .Select(k => new UyeDto
                {
                    Id = k.kullanici_id,
                    Ad = k.ad,
                    Soyad = k.soyad,
                    Email = k.email,
                    Telefon = k.telefon,
                    Rol = "uye",
                    DogumTarihi = k.dogum_tarihi,
                    Cinsiyet = k.cinsiyet,
                    GelmeSayisi = 0 // gelme_sayisi property'si yok, 0 olarak ayarlıyoruz
                })
                .ToListAsync();

            return Ok(uyeler);
        }

        // ✅ TEK ÜYE DETAYI GETİR
        [HttpGet("{id}")]
        public async Task<IActionResult> GetUyeById(int id)
        {
            var uye = await _context.kullanici
                .Where(k => k.kullanici_id == id && k.rol == rol_tipi.uye)
                .Select(k => new UyeDto
                {
                    Id = k.kullanici_id,
                    Ad = k.ad,
                    Soyad = k.soyad,
                    Email = k.email,
                    Telefon = k.telefon,
                    Rol = "uye",
                    DogumTarihi = k.dogum_tarihi,
                    Cinsiyet = k.cinsiyet,
                    GelmeSayisi = 0 // gelme_sayisi property'si yok, 0 olarak ayarlıyoruz
                })
                .FirstOrDefaultAsync();

            if (uye == null)
                return NotFound("Üye bulunamadı.");

            return Ok(uye);
        }

        // ✅ YENİ ÜYE EKLE
        [HttpPost("ekle")]
        public async Task<IActionResult> AddUye([FromBody] UyeDto yeniUye)
        {
            if (yeniUye == null)
                return BadRequest("Geçersiz veri.");

            var uye = new Kullanici
            {
                ad = yeniUye.Ad,
                soyad = yeniUye.Soyad,
                email = yeniUye.Email,
                telefon = yeniUye.Telefon,
                dogum_tarihi = yeniUye.DogumTarihi,
                cinsiyet = yeniUye.Cinsiyet,
                rol = rol_tipi.uye,
                kayit_tarihi = DateTime.Now
            };

            _context.kullanici.Add(uye);
            await _context.SaveChangesAsync();

            return Ok("Üye başarıyla eklendi.");
        }

        // ✅ ÜYE GÜNCELLE
        [HttpPut("duzenle/{id}")]
        public async Task<IActionResult> UpdateUye(int id, [FromBody] UyeDto guncelUye)
        {
            var uye = await _context.kullanici.FirstOrDefaultAsync(k => k.kullanici_id == id && k.rol == rol_tipi.uye);

            if (uye == null)
                return NotFound("Üye bulunamadı.");

            uye.ad = guncelUye.Ad;
            uye.soyad = guncelUye.Soyad;
            uye.email = guncelUye.Email;
            uye.telefon = guncelUye.Telefon;
            uye.cinsiyet = guncelUye.Cinsiyet;
            uye.dogum_tarihi = guncelUye.DogumTarihi;

            await _context.SaveChangesAsync();

            return Ok("Üye bilgileri güncellendi.");
        }

        // ✅ ÜYE SİL
        [HttpDelete("sil/{id}")]
        public async Task<IActionResult> DeleteUye(int id)
        {
            var uye = await _context.kullanici.FirstOrDefaultAsync(k => k.kullanici_id == id && k.rol == rol_tipi.uye);

            if (uye == null)
                return NotFound("Üye bulunamadı.");

            _context.kullanici.Remove(uye);
            await _context.SaveChangesAsync();

            return Ok("Üye başarıyla silindi.");
        }
    }
}
