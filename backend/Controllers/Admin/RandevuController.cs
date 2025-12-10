using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using static FitnessApp.Enums.Enums;
using FitnessApp.Dto;
using fitnessApp.Models;
using FitnessApp.Models;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/admin/[controller]")]
    public class RandevularController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public RandevularController(FitnessDbContext context)
        {
            _context = context;
        }

        [HttpPost("ozel-ders")]
        public async Task<IActionResult> CreateOzelDers([FromBody] RandevuDto dto)
        {
            var antrenor = await _context.kullanici.FindAsync(dto.AntrenorId);
            var uye = await _context.kullanici.FindAsync(dto.UyeId);
            var salon = await _context.Salonlar.FindAsync(dto.SalonId);

            if (antrenor == null || uye == null || salon == null)
                return BadRequest("Geçersiz antrenör, üye veya salon.");

            var randevu = new Randevular
            {
                antrenor_id = dto.AntrenorId,
                baslangic_zamani = dto.BaslangicZamani,
                bitis_zamani = dto.BitisZamani,
                tur = randevu_tur_enum.ozel,
                durum = randevu_durum_enum.beklemede,
                    olusturma_tarihi = DateTime.Now,
                Antrenor = antrenor
            };

            _context.randevular.Add(randevu);
            await _context.SaveChangesAsync();


            var randevuuye = new Randevuuye
            {
                RandevuId = randevu.randevu_id,
                UyeId = dto.UyeId
            };
            _context.RandevuUye.Add(randevuuye);
            await _context.SaveChangesAsync();

            return Ok(new { RandevuId = randevu.randevu_id, Message = "Özel ders planlandı." });
        }

        [HttpPut("iptal/{randevuId}")]
        public async Task<IActionResult> IptalDers(int randevuId, [FromQuery] int antrenorId)
        {

            var ders = await _context.randevular.FindAsync(randevuId);
            if (ders == null)
                return NotFound("Ders bulunamadı.");


            if (ders.antrenor_id != antrenorId)
                return Forbid("Sadece kendi verdiğiniz dersi iptal edebilirsiniz.");

            ders.durum = randevu_durum_enum.iptal;

            _context.randevular.Update(ders);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Ders iptal edildi.", RandevuId = ders.randevu_id });
        }

    }
}