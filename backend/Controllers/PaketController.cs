using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Models;
using FitnessApp.Data;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PaketController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public PaketController(FitnessDbContext context)
        {
            _context = context;
        }

        // 🔹 Tüm paketleri getir
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Paket>>> GetPaketler()
        {
            var paketler = await _context.Paketler
                .Include(p => p.salon) // salon bilgisini dahil et (isteğe bağlı)
                .ToListAsync();

            return Ok(paketler);
        }

        // 🔹 ID’ye göre tek paket getir
        [HttpGet("{id}")]
        public async Task<ActionResult<Paket>> GetPaketById(int id)
        {
            var paket = await _context.Paketler
                .Include(p => p.salon)
                .FirstOrDefaultAsync(p => p.paket_id == id);

            if (paket == null)
                return NotFound(new { message = "Paket bulunamadı." });

            return Ok(paket);
        }

        // 🔹 Yeni paket ekle
        [HttpPost]
        public async Task<ActionResult<Paket>> AddPaket([FromBody] Paket paket)
        {
            // 1️⃣ Model validation
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // 2️⃣ salon_id'nin geçerli olup olmadığını kontrol et
            if (paket.salon_id <= 0) // 0 veya negatif değerler için ekstra kontrol
                return BadRequest("Salon ID must be greater than 0.");

            var salonExists = await _context.Salonlar.AnyAsync(s => s.salon_id == paket.salon_id);
            if (!salonExists)
                return BadRequest($"Salon with ID {paket.salon_id} does not exist.");

            // 3️⃣ Paket ekleme
            _context.Paketler.Add(paket);
            await _context.SaveChangesAsync();

            // 4️⃣ Başarılı yanıt döndür
            return CreatedAtAction(nameof(GetPaketById), new { id = paket.paket_id }, paket);
        }





        // 🔹 Paket güncelle
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePaket(int id, [FromBody] Paket paket)
        {
            // URL'deki id ile paketi bul
            var mevcutPaket = await _context.Paketler.FindAsync(id);
            if (mevcutPaket == null)
                return NotFound(new { message = "Güncellenecek paket bulunamadı." });

            // Güncellenecek alanlar
            mevcutPaket.salon_id = paket.salon_id;
            mevcutPaket.paket_adi = paket.paket_adi;
            mevcutPaket.paket_detayi = paket.paket_detayi;
            mevcutPaket.fiyat = paket.fiyat;
            mevcutPaket.sure_gun = paket.sure_gun;

            // Değişiklikleri kaydet
            await _context.SaveChangesAsync();

            return Ok(mevcutPaket);
        }



        // 🔹 Paket sil
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePaket(int id)
        {
            var paket = await _context.Paketler.FindAsync(id);
            if (paket == null)
                return NotFound(new { message = "Silinecek paket bulunamadı." });

            _context.Paketler.Remove(paket);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Paket başarıyla silindi." });
        }

        // 🔹 Belirli salona ait paketleri getir
        [HttpGet("salon/{salonId}")]
        public async Task<ActionResult<IEnumerable<Paket>>> GetPaketlerBySalonId(int salonId)
        {
            var paketler = await _context.Paketler
                .Where(p => p.salon_id == salonId)
                .ToListAsync();

            if (paketler == null || !paketler.Any())
                return NotFound(new { message = "Bu salona ait paket bulunamadı." });

            return Ok(paketler);
        }
    }
}
