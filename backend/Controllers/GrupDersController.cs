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

        // GET: api/GrupDers
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var dersler = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .ToListAsync();

            return Ok(dersler);
        }

        // GET: api/GrupDers/5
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

        // POST: api/GrupDers
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] GrupDersDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // 1) Grup dersi oluştur
            var yeniDers = new GrupDers
            {
                DersId = dto.DersId,          // 🔥 En önemli satır - NULL gitmesin diye
                Tarih = dto.Tarih,
                Saat = dto.Saat,
                MaxKatilimci = dto.MaxKatilimci,
                Aciklama = dto.Aciklama
            };

            _context.GrupDersleri.Add(yeniDers);
            await _context.SaveChangesAsync();   // 🔥 Burada ID oluşuyor (grupders_id)

            // 2) Ders günlerini ekle
            foreach (var gunDto in dto.Gunler)
            {
                var dersGun = new DersGunleri
                {
                    GrupDersId = yeniDers.GrupDersId,  // FK doğru
                    DersId = dto.DersId,               // 🔥 NULL gitmesini önleyen satır
                    Gun = gunDto.Gun,
                    BaslangicSaati = gunDto.BaslangicSaati,
                    BitisSaati = gunDto.BitisSaati
                };

                _context.DersGunleri.Add(dersGun);
            }

            // 3) Kaydet
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Grup dersi ve ders günleri başarıyla oluşturuldu.",
                grupDersId = yeniDers.GrupDersId,
                dersId = dto.DersId
            });
        }

        // PUT: api/GrupDers/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] GrupDersDto dto)
        {
            var ders = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .FirstOrDefaultAsync(g => g.GrupDersId == id);

            if (ders == null)
                return NotFound();

            ders.DersId = dto.DersId;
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