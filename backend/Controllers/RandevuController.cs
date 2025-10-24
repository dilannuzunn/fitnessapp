using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RandevularController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public RandevularController(FitnessDbContext context)
        {
            _context = context;
        }

        // Tüm dersler (Özel ve Grup)
        [HttpGet("dersler")]
        public async Task<IActionResult> GetDersler()
        {
            var dersler = await _context.randevular
                .Include(r => r.Antrenor) // Navigation property ile antrenör bilgisi
                .OrderByDescending(r => r.baslangic_zamani)
                .Select(r => new
                {
                    r.randevu_id,
                    r.antrenor_id,
                    AntrenorAd = r.Antrenor.ad,
                    AntrenorSoyad = r.Antrenor.soyad,
                    r.baslangic_zamani,
                    r.bitis_zamani,
                    Tur = r.tur.ToString(),    // Enum -> string
                    Durum = r.durum.ToString() // Enum -> string
                })
                .ToListAsync();

            return Ok(dersler);
        }

        // Sadece Özel veya Grup dersleri
        [HttpGet("dersler/{tur}")]
        public async Task<IActionResult> GetDerslerByTur(string tur)
        {
            if (tur != "Ozel" && tur != "Grup")
                return BadRequest("Geçersiz tür. 'Ozel' veya 'Grup' olmalı.");

            var dersler = await _context.randevular
                .Include(r => r.Antrenor)
                .Where(r => r.tur.ToString() == tur)
                .OrderByDescending(r => r.baslangic_zamani)
                .Select(r => new
                {
                    r.randevu_id,
                    r.antrenor_id,
                    AntrenorAd = r.Antrenor.ad,
                    AntrenorSoyad = r.Antrenor.soyad,
                    r.baslangic_zamani,
                    r.bitis_zamani,
                    Tur = r.tur.ToString(),
                    Durum = r.durum.ToString()
                })
                .ToListAsync();

            return Ok(dersler);
        }

        [HttpPost("ekle")]
        public async Task<IActionResult> AddDers([FromBody] RandevuCreateDto dto)
        {
            // Enum dönüşümleri
            if (!Enum.TryParse<randevu_tur_enum>(dto.Tur.ToString(), out var tur))
                return BadRequest("Geçersiz tür. 'Ozel' veya 'Grup' olmalı.");

            if (!Enum.TryParse<randevu_durum_enum>(dto.Durum.ToString(), out var durum))
                return BadRequest("Geçersiz durum.");

            var randevu = new Randevular
            {
                antrenor_id = dto.AntrenorId,
                baslangic_zamani = dto.BaslangicZamani,
                bitis_zamani = dto.BitisZamani,
                tur = tur,
                durum = durum
            };

            _context.randevular.Add(randevu);
            await _context.SaveChangesAsync();

            return Ok(randevu);
        }
        [HttpPut("iptal/{randevuId}")]
        public async Task<IActionResult> IptalDers(int randevuId, [FromQuery] int antrenorId)
        {
            // Ders bulunuyor mu?
            var ders = await _context.randevular.FindAsync(randevuId);
            if (ders == null)
                return NotFound("Ders bulunamadı.");

            // Sadece kendi dersini iptal edebilir
            if (ders.antrenor_id != antrenorId)
                return Forbid("Sadece kendi verdiğiniz dersi iptal edebilirsiniz.");

            // Enum'u Iptal olarak güncelle
            ders.durum = randevu_durum_enum.iptal;

            _context.randevular.Update(ders);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Ders iptal edildi.", RandevuId = ders.randevu_id });
        }

    }
}
