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
                    Rol = rol_tipi.uye,
                    DogumTarihi = k.dogum_tarihi,
                    Cinsiyet = k.cinsiyet,
                    GelmeSayisi= k.gelme_sayisi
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
                    Rol = rol_tipi.uye,
                    DogumTarihi = k.dogum_tarihi,
                    Cinsiyet = k.cinsiyet,
                    GelmeSayisi = k.gelme_sayisi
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

        // ✅ ÜYE GÜNCELLE (Güvenli Enum Parse ile)
        [HttpPut("duzenle/{id}")]
        public async Task<IActionResult> UpdateUye(int id, [FromBody] UyeDto guncelUye)
        {
            var uye = await _context.kullanici
                .FirstOrDefaultAsync(k => k.kullanici_id == id && k.rol == rol_tipi.uye);

            if (uye == null)
                return NotFound("Üye bulunamadı.");

            // Temel alanlar
            uye.ad = guncelUye.Ad;
            uye.soyad = guncelUye.Soyad;
            uye.email = guncelUye.Email;
            uye.telefon = guncelUye.Telefon;
            uye.dogum_tarihi = guncelUye.DogumTarihi;
            uye.cinsiyet = guncelUye.Cinsiyet;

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

        [HttpGet("kupona-yakin")]
        public async Task<IActionResult> GetUyelerKuponaYakin()
        {
            int kuponLimiti = 100;
            int yakin = 80;

            var uyelerVeGunler = await _context.kullanici
                .Where(k => k.rol == rol_tipi.uye)
                .Where(k => k.gelme_sayisi >= yakin && k.gelme_sayisi < kuponLimiti)
                .Select(k => new
                {
                    UyeId = k.kullanici_id,
                    AdSoyad = k.ad + " " + k.soyad,
                    Email = k.email,
                    GelmeGunSayisi = k.gelme_sayisi
                })
                .OrderByDescending(x => x.GelmeGunSayisi)
                .ToListAsync();

            return Ok(uyelerVeGunler);
        }

        [HttpGet("sayisi")]
        public async Task<IActionResult> GetUyeSayisi()
        {
            var uyeSayisi = await _context.kullanici
                .Where(k => k.rol == rol_tipi.uye)
                .CountAsync();

            var antrenorSayisi = await _context.kullanici
                .Where(k => k.rol == rol_tipi.antrenor)
                .CountAsync();

            var simdi = DateTime.UtcNow;
            var aktifDersSayisi = await _context.randevular
                .Where(r => r.durum == randevu_durum_enum.onaylandı && 
                           r.baslangic_zamani >= DateTime.Now)
                .CountAsync();

            return Ok(new 
            { 
                toplamUyeSayisi = uyeSayisi,
                toplamAntrenorSayisi = antrenorSayisi,
                aktifDersSayisi = aktifDersSayisi
            });
        }

        [HttpGet("paket-dagilimi")]
        public async Task<IActionResult> GetPaketDagilimi()
        {
            var simdi = DateTime.UtcNow;
            
            // Aktif abonelikleri paketlere göre grupla
            var paketDagilimi = await _context.Abonelikler
                .Where(a => a.BitisTarihi >= simdi && a.durum == abonelik_durum_enum.aktif)
                .GroupBy(a => new { a.PaketId, a.Paket!.paket_adi })
                .Select(g => new
                {
                    PaketId = g.Key.PaketId,
                    PaketAdi = g.Key.paket_adi,
                    KullaniciSayisi = g.Count()
                })
                .ToListAsync();

            // Toplam aktif abonelik sayısı
            var toplamAbonelik = paketDagilimi.Sum(p => p.KullaniciSayisi);

            // Yüzdelik hesaplama
            var sonuc = paketDagilimi.Select(p => new
            {
                p.PaketId,
                p.PaketAdi,
                p.KullaniciSayisi,
                Yuzde = toplamAbonelik > 0 
                    ? Math.Round((decimal)p.KullaniciSayisi / toplamAbonelik * 100, 2) 
                    : 0
            }).ToList();

            return Ok(new
            {
                toplamAktifAbonelik = toplamAbonelik,
                paketler = sonuc
            });
        }
    
    }
}
