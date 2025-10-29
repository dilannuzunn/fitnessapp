using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using FitnessApp.Models;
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

        // 🔹 Tüm salonları getir
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Salon>>> GetSalonlar()
        {
            var salonlar = await _context.Salonlar.ToListAsync();
            return Ok(salonlar);
        }

        // 🔹 ID'ye göre salon getir
        [HttpGet("{id}")]
        public async Task<ActionResult<Salon>> GetSalonById(int id)
        {
            var salon = await _context.Salonlar.FindAsync(id);
            if (salon == null) return NotFound();
            return Ok(salon);
        }

        // 🔹 Salon ve paketlerini getir
        [HttpGet("{id}/paketler")]
        public async Task<ActionResult<Salon>> GetSalonWithPaketler(int id)
        {
            var salon = await _context.Salonlar
                .Include(s => s.paketler) // Paketleri dahil et
                .FirstOrDefaultAsync(s => s.salon_id == id);

            if (salon == null) return NotFound();
            return Ok(salon);
        }

        // 🔹 Yeni salon ekle
        [HttpPost]
        public async Task<ActionResult<SalonDto>> AddSalon([FromBody] SalonDto salondto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // SalonDto'yu Salon modeline dönüştür
            var salon = new Salon
            {
                ad = salondto.ad,
                adres = salondto.adres,
                telefon = salondto.telefon,
                kapasite = salondto.kapasite,
                aktif_uye_sayisi = 0,
            };

            _context.Salonlar.Add(salon);
            await _context.SaveChangesAsync();
            
            // Geri dönerken SalonDto oluştur
            var resultDto = new SalonDto
            {
                salon_id = salon.salon_id,
                ad = salon.ad,
                adres = salon.adres,
                telefon = salon.telefon,
                kapasite = salon.kapasite
            };

            return CreatedAtAction(nameof(GetSalonById), new { id = salon.salon_id }, resultDto);
        }



        // 🔹 Mevcut salonu güncelle
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSalon(int id, [FromBody] Salon salon)
        {
            var mevcutSalon = await _context.Salonlar.FindAsync(id);
            if (mevcutSalon == null)
                return NotFound(new { message = "Güncellenecek salon bulunamadı." });

            mevcutSalon.ad = salon.ad;
            mevcutSalon.adres = salon.adres;
            mevcutSalon.telefon = salon.telefon;
            mevcutSalon.kapasite = salon.kapasite;

            await _context.SaveChangesAsync();
            return Ok(mevcutSalon);
        }



        // 🔹 Salon sil
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSalon(int id)
        {
            var salon = await _context.Salonlar.Include(s => s.paketler)
                                               .FirstOrDefaultAsync(s => s.salon_id == id);
            if (salon == null)
                return NotFound(new { message = "Salon bulunamadı." });

            // Önce paketleri sil
            _context.Paketler.RemoveRange(salon.paketler);

            // Sonra salonu sil
            _context.Salonlar.Remove(salon);
            await _context.SaveChangesAsync();

            return NoContent();
        }


    }
}
