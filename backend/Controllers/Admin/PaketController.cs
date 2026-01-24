using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Helpers;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/admin/[controller]")]
    public class PaketController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public PaketController(FitnessDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetPaketler()
        {
            var paketler = await _context.Paketler
                .Include(p => p.salon)
                .Select(p => new
                {
                    p.paket_id,
                    p.paket_adi,
                    p.paket_detayi,
                    p.fiyat,
                    p.sure_gun,
                    p.ozel_ders_hakki,
                    populer = p.PopulerMi,
                    Ozellikler = _context.PaketOzellikAtama
                        .Where(pa => pa.paket_id == p.paket_id)
                        .Include(pa => pa.Ozellik)
                        .Select(pa => pa.Ozellik.OzellikAdi)
                        .ToList()
                })
                .ToListAsync();

            return Ok(paketler);
        }
        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetPaketById(int id)
        {
            var paket = await _context.Paketler
                .Include(p => p.salon)
                .FirstOrDefaultAsync(p => p.paket_id == id);

            if (paket == null)
                return NotFound(new { message = "Paket bulunamadı." });

            var ozellikler = await _context.PaketOzellikAtama
                .Where(pa => pa.paket_id == paket.paket_id)
                .Include(pa => pa.Ozellik)
                .Select(pa => pa.Ozellik.OzellikAdi)
                .ToListAsync();

            return Ok(new
            {
                paket.paket_id,
                paket.paket_adi,
                paket.paket_detayi,
                paket.fiyat,
                paket.sure_gun,
                paket.ozel_ders_hakki,
                populer = paket.PopulerMi,
                Salon = paket.salon != null ? paket.salon.ad : null,
                Ozellikler = ozellikler
            });
        }

        [HttpGet("ozellikler")]
        public async Task<IActionResult> GetAllOzellikler()
        {
            var ozellikler = await _context.PaketOzellikler
                .OrderBy(o => o.OzellikAdi)
                .ToListAsync();

            return Ok(ozellikler.Select(o => new { o.OzellikId, o.OzellikAdi }));
        }

        [HttpPost("ozellikler")]
        public async Task<IActionResult> CreateOzellik([FromBody] OzellikCreateRequest request)
        {
            if (string.IsNullOrWhiteSpace(request?.OzellikAdi))
                return BadRequest(new { message = "Özellik adı boş olamaz." });

            var existingOzellik = await _context.PaketOzellikler
                .FirstOrDefaultAsync(o => o.OzellikAdi.ToLower() == request.OzellikAdi.ToLower());

            if (existingOzellik != null)
                return BadRequest(new { message = "Bu özellik zaten mevcut." });

            var ozellik = new PaketOzellik { OzellikAdi = request.OzellikAdi };
            _context.PaketOzellikler.Add(ozellik);
            await _context.SaveChangesAsync();

            return Ok(new { ozellik.OzellikId, ozellik.OzellikAdi });
        }

        [HttpDelete("ozellikler/{id}")]
        public async Task<IActionResult> DeleteOzellik(int id)
        {
            var ozellik = await _context.PaketOzellikler.FindAsync(id);
            if (ozellik == null)
                return NotFound(new { message = "Özellik bulunamadı." });

            // Eğer bu özellik paketlerde kullanılıyorsa, ilişkileri kaldır
            var atamalar = await _context.PaketOzellikAtama
                .Where(pa => pa.ozellik_id == id)
                .ToListAsync();

            if (atamalar.Any())
                _context.PaketOzellikAtama.RemoveRange(atamalar);

            _context.PaketOzellikler.Remove(ozellik);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Özellik silindi." });
        }

        [AdminAuthorize]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePaket(int id, [FromBody] PaketDto dto)
        {
            var paket = await _context.Paketler.FindAsync(id);
            if (paket == null)
                return NotFound(new { message = "Güncellenecek paket bulunamadı." });

            // Eğer bu paket popüler yapılıyorsa, diğer tüm paketlerin popüler durumunu kaldır
            if (dto.populer)
            {
                var digerPaketler = await _context.Paketler
                    .Where(p => p.paket_id != id && p.PopulerMi)
                    .ToListAsync();

                foreach (var diger in digerPaketler)
                {
                    diger.PopulerMi = false;
                }
            }

            paket.salon_id = dto.salon_id;
            paket.paket_adi = dto.paket_adi;
            paket.paket_detayi = dto.paket_detayi;
            paket.fiyat = dto.fiyat;
            paket.PopulerMi = dto.populer;
            paket.sure_gun = dto.sure_gun;
            paket.ozel_ders_hakki = dto.ozel_ders_hakki;

            // Özellik güncellemesi
            var mevcutOzellikAtamalar = await _context.PaketOzellikAtama
                .Where(pa => pa.paket_id == paket.paket_id)
                .ToListAsync();

            _context.PaketOzellikAtama.RemoveRange(mevcutOzellikAtamalar);
            await _context.SaveChangesAsync();

            foreach (var ozellikAdi in dto.ozellikler)
            {
                var ozellik = await _context.PaketOzellikler
                    .FirstOrDefaultAsync(o => o.OzellikAdi.ToLower() == ozellikAdi.ToLower());

                if (ozellik == null)
                {
                    ozellik = new PaketOzellik { OzellikAdi = ozellikAdi };
                    _context.PaketOzellikler.Add(ozellik);
                    await _context.SaveChangesAsync();
                }

                _context.PaketOzellikAtama.Add(new PaketOzellikAtama
                {
                    paket_id = paket.paket_id,
                    ozellik_id = ozellik.OzellikId
                });
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Paket güncellendi." });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePaket(int id)
        {
            var paket = await _context.Paketler.FindAsync(id);
            if (paket == null)
                return NotFound(new { message = "Silinecek paket bulunamadı." });

            // Önce aratabloları temizle
            var atamalar = _context.PaketOzellikAtama.Where(pa => pa.paket_id == id);
            _context.PaketOzellikAtama.RemoveRange(atamalar);

            _context.Paketler.Remove(paket);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Paket başarıyla silindi." });
        }

        // 🔹 Belirli salona ait paketleri getir
        [HttpGet("salon/{salonId}")]
        public async Task<ActionResult<IEnumerable<object>>> GetPaketlerBySalonId(int salonId)
        {
            var paketler = await _context.Paketler
                .Where(p => p.salon_id == salonId)
                .Select(p => new
                {
                    p.paket_id,
                    p.paket_adi,
                    p.paket_detayi,
                    p.fiyat,
                    p.sure_gun,
                    p.ozel_ders_hakki,
                    p.PopulerMi,
                    Ozellikler = _context.PaketOzellikAtama
                        .Where(pa => pa.paket_id == p.paket_id)
                        .Include(pa => pa.Ozellik)
                        .Select(pa => pa.Ozellik.OzellikAdi)
                        .ToList()
                })
                .ToListAsync();

            if (!paketler.Any())
                return NotFound(new { message = "Bu salona ait paket bulunamadı." });

            return Ok(paketler);
        }

        [HttpPost("paket-ekle")]
        public async Task<IActionResult> CreatePaket([FromBody] PaketDto dto)
        {
            // Eğer bu paket popüler yapılıyorsa, diğer tüm paketlerin popüler durumunu kaldır
            if (dto.populer)
            {
                var digerPaketler = await _context.Paketler
                    .Where(p => p.PopulerMi)
                    .ToListAsync();

                foreach (var diger in digerPaketler)
                {
                    diger.PopulerMi = false;
                }
            }

            var paket = new Paket
            {
                salon_id = dto.salon_id,
                paket_adi = dto.paket_adi,
                paket_detayi = dto.paket_detayi,
                fiyat = dto.fiyat,
                PopulerMi = dto.populer,
                sure_gun = dto.sure_gun,
                ozel_ders_hakki = dto.ozel_ders_hakki
            };

            _context.Paketler.Add(paket);
            await _context.SaveChangesAsync();


            foreach (var ozellikAdi in dto.ozellikler)
            {
                var ozellik = await _context.PaketOzellikler
                    .FirstOrDefaultAsync(o => o.OzellikAdi.ToLower() == ozellikAdi.ToLower());


                if (ozellik == null)
                {
                    ozellik = new PaketOzellik
                    {
                        OzellikAdi = ozellikAdi
                    };

                    _context.PaketOzellikler.Add(ozellik);
                    await _context.SaveChangesAsync();
                }

                // 3) Atama tablosuna ekle
                _context.PaketOzellikAtama.Add(new PaketOzellikAtama
                {
                    paket_id = paket.paket_id,
                    ozellik_id = ozellik.OzellikId
                });
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                paket.paket_id,
                paket.paket_adi,
                paket.fiyat,
                paket.sure_gun,
                ozellikler = dto.ozellikler
            });

        }

    }
}