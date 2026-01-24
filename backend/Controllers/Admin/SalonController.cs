using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using backend.Models;
using FitnessApp.Dto;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SalonController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public SalonController(FitnessDbContext context)
        {
            _context = context;
        }

        // 🔹 1. Tüm salonları özellikleriyle birlikte getir
        [HttpGet]
        public async Task<IActionResult> GetSalonlarWithOzellikler()
        {
            var salonlar = await _context.Salonlar
                .Include(s => s.salonOzellikleri)
                    .ThenInclude(r => r.ozellik)
                .ToListAsync();

            var result = salonlar.Select(s => new
            {
                s.salon_id,
                s.ad,
                s.adres,
                s.telefon,
                s.kapasite,
                s.aciklama,
                s.CalismaSaatiBas,
                s.CalismaSaatiBit,
                s.web_sitesi,
                s.e_posta,
                s.aktif_uye_sayisi,
                ozellikler = s.salonOzellikleri
                                .Select(r => new { r.ozellik.OzellikId, r.ozellik.Ad })
                                .ToList()
            });

            return Ok(result);
        }

        // 🔹 2. Tüm özellikleri getir
        [HttpGet("ozellikler")]
        public async Task<IActionResult> GetAllOzellikler()
        {
            var ozellikler = await _context.SalonOzellikler
                .OrderBy(o => o.Ad)
                .ToListAsync();

            return Ok(ozellikler.Select(o => new { o.OzellikId, o.Ad }));
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSalon(int id, [FromBody] SalonDto salondto)
        {
            var salon = await _context.Salonlar
                .Include(s => s.salonOzellikleri)
                    .ThenInclude(r => r.ozellik)
                .FirstOrDefaultAsync(s => s.salon_id == id);

            if (salon == null)
                return NotFound(new { message = "Salon bulunamadı." });


            salon.ad = salondto.ad;
            salon.adres = salondto.Adres;
            salon.telefon = salondto.Telefon;
            salon.kapasite = salondto.Kapasite;
            salon.aciklama = salondto.Aciklama;
            salon.CalismaSaatiBas = salondto.CalismaBaslangicSaati;
            salon.CalismaSaatiBit = salondto.CalismaBitisSaati;
            salon.web_sitesi = salondto.Web_sitesi;
            salon.e_posta = salondto.E_posta;


            // Özellikleri string isimlerle güncelle
            if (salondto.OzellikAdlari != null && salondto.OzellikAdlari.Count > 0)
            {
                // 1️⃣ Mevcut ilişkileri temizle
                _context.SalonOzellikRel.RemoveRange(salon.salonOzellikleri);
                await _context.SaveChangesAsync();

                var yeniOzellikRel = new List<SalonOzellikRel>();

                // 2️⃣ Gelen isimleri kontrol et / ekle
                foreach (var ad in salondto.OzellikAdlari)
                {
                    var oz = await _context.SalonOzellikler
                                .FirstOrDefaultAsync(o => o.Ad.ToLower() == ad.ToLower());

                    if (oz == null)
                    {
                        oz = new SalonOzellik { Ad = ad };
                        _context.SalonOzellikler.Add(oz);
                        await _context.SaveChangesAsync();
                    }

                    // 3️⃣ İlişki ekle (tracked entities ile)
                    var rel = new SalonOzellikRel
                    {
                        SalonId = salon.salon_id,
                        OzellikId = oz.OzellikId
                    };
                    yeniOzellikRel.Add(rel);
                    _context.SalonOzellikRel.Add(rel);
                }

                await _context.SaveChangesAsync();
            }
            else
            {
                // Özellik yoksa mevcut ilişkileri temizle
                _context.SalonOzellikRel.RemoveRange(salon.salonOzellikleri);
                await _context.SaveChangesAsync();
            }

            await _context.SaveChangesAsync();

            // 🔹 DTO ile döndür, sonsuz döngüyü önle
            var result = new
            {
                salon.salon_id,
                salon.ad,
                salon.adres,
                salon.telefon,
                salon.kapasite,
                salon.aciklama,
                salon.CalismaSaatiBas,
                salon.CalismaSaatiBit,
                salon.web_sitesi,
                salon.e_posta,
                ozellikler = salon.salonOzellikleri
                                .Select(r => new { r.ozellik.OzellikId, r.ozellik.Ad })
                                .ToList()
            };

            return Ok(new { message = "Salon başarıyla güncellendi.", salon = result });
        }


    }
}
