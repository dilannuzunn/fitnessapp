using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Helpers;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GrupDersController : ControllerBase
    {
        private readonly FitnessDbContext _context;
        private readonly AuthHelper _authHelper;
       
        public GrupDersController(FitnessDbContext context, AuthHelper authHelper)
        {
            _context = context;
            _authHelper = authHelper;
            
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var ders = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .FirstOrDefaultAsync(g => g.GrupDersId == id);

            if (ders == null)
                return NotFound();

            return Ok(ders);
        }


        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] GrupDersDto dto)
        {
            var ders = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .FirstOrDefaultAsync(g => g.GrupDersId == id);

            if (ders == null)
                return NotFound();
            ders.Tarih = dto.Tarih;
            ders.Saat = dto.Saat;
            ders.MaxKatilimci = dto.MaxKatilimci;
            ders.Aciklama = dto.Aciklama;
            ders.UpdatedAt = DateTime.UtcNow;

            // Eski günleri sil
            _context.DersGunleri.RemoveRange(ders.DersGunleri);

            // Yeni günleri ekle
            foreach (var g in dto.Gunler)
            {
                _context.DersGunleri.Add(new DersGunleri
                {
                    GrupDersId = id,
                    Gun = g.Gun,
                    BaslangicSaati = g.BaslangicSaati,
                    BitisSaati = g.BitisSaati
                });
            }

            await _context.SaveChangesAsync();
            return Ok("Grup dersi güncellendi");
        }

        // DELETE: api/GrupDers/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var ders = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .FirstOrDefaultAsync(g => g.GrupDersId == id);

            if (ders == null)
                return NotFound();

            _context.DersGunleri.RemoveRange(ders.DersGunleri);
            _context.GrupDersleri.Remove(ders);

            await _context.SaveChangesAsync();
            return Ok("Grup dersi silindi");
        }
    }
}