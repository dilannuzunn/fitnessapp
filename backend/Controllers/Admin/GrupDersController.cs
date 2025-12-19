using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Models;
using FitnessApp.Helpers;

namespace FitnessApp.Controllers.Admin
{
    [Route("api/admin/[controller]")]
    [ApiController]
    public class GrupDersController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public GrupDersController(FitnessDbContext context)
        {
            _context = context;
        }

        // GET: api/admin/GrupDers/grup-ders
        [HttpGet("grup-ders")]
        public async Task<IActionResult> GetAll()
        {
            var dersler = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .Include(g => g.DersAntrenor)
                .ToListAsync();

            var response = dersler.Select(d => new GrupDersResponseAdminDto
            {
                GrupDersId = d.GrupDersId,
                DersIsmi = d.DersIsmi,
                Tarih = d.Tarih,
                Saat = d.Saat,
                MaxKatilimci = d.MaxKatilimci,
                Aciklama = d.Aciklama,
                KatilimciSayisi = _context.DersKatilim.Count(k => k.DersId == d.GrupDersId),
                DersGunleri = d.DersGunleri.Select(g => new DersGunleriDto
                {
                    Gun = g.Gun,
                    BaslangicSaati = g.BaslangicSaati,
                    BitisSaati = g.BitisSaati
                }).ToList()
            }).ToList();

            return Ok(response);
        }

        // GET: api/admin/GrupDers/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var ders = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .Include(g => g.DersAntrenor)
                .FirstOrDefaultAsync(g => g.GrupDersId == id);

            if (ders == null) return NotFound();

            var response = new GrupDersResponseAdminDto
            {
                GrupDersId = ders.GrupDersId,
                DersIsmi = ders.DersIsmi,
                Tarih = ders.Tarih,
                Saat = ders.Saat,
                MaxKatilimci = ders.MaxKatilimci,
                Aciklama = ders.Aciklama,
                KatilimciSayisi = _context.DersKatilim.Count(k => k.DersId == ders.GrupDersId),
                DersGunleri = ders.DersGunleri.Select(g => new DersGunleriDto
                {
                    Gun = g.Gun,
                    BaslangicSaati = g.BaslangicSaati,
                    BitisSaati = g.BitisSaati
                }).ToList()
            };

            return Ok(response);
        }

        // POST: api/admin/GrupDers
        [AdminAuthorize]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] GrupDersDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            // Antrenörün çalıştığı günleri al
            var calismaGunleri = await _context.AntrenorCalismaGunleri
                .Where(a => a.AntrenorId == dto.AntrenorId && a.Dolu == false)
                .Select(a => a.Gun)
                .ToListAsync();

            foreach (var gunDto in dto.Gunler)
            {
                if (!calismaGunleri.Contains(gunDto.Gun))
                    return BadRequest(new { message = $"Antrenör bu gün çalışmıyor: {gunDto.Gun}" });
            }

            // Ders çakışmalarını kontrol et
            foreach (var gunDto in dto.Gunler)
            {
                bool cakisma = await _context.DersGunleri
                    .Include(d => d.GrupDers)
                    .AnyAsync(d =>
                        d.Gun == gunDto.Gun &&
                        d.GrupDers.DersAntrenor.Any(a => a.AntrenorId == dto.AntrenorId) &&
                        (
                            (gunDto.BaslangicSaati >= d.BaslangicSaati && gunDto.BaslangicSaati < d.BitisSaati) ||
                            (gunDto.BitisSaati > d.BaslangicSaati && gunDto.BitisSaati <= d.BitisSaati)
                        )
                    );

                if (cakisma)
                    return BadRequest(new { message = $"{gunDto.Gun} günü için antrenörün bu saat aralığında başka dersi var." });
            }

            // Yeni grup dersi oluştur
            var yeniDers = new GrupDers
            {
                DersIsmi = dto.DersIsmi,
                Tarih = dto.Tarih,
                Saat = dto.Saat,
                MaxKatilimci = dto.MaxKatilimci,
                Aciklama = dto.Aciklama
            };

            _context.GrupDersleri.Add(yeniDers);
            await _context.SaveChangesAsync();

            // DersAntrenor ilişkisinin eklenmesi
            var antrenor = await _context.kullanici.FindAsync(dto.AntrenorId);
            if (antrenor == null) return BadRequest(new { message = "Geçersiz Antrenör ID." });

            var dersAntrenor = new DersAntrenor
            {
                DersId = yeniDers.GrupDersId,
                AntrenorId = antrenor.kullanici_id
            };

            _context.DersAntrenor.Add(dersAntrenor);
            await _context.SaveChangesAsync();

            // Ders günlerini ekle
            foreach (var gunDto in dto.Gunler)
            {
                var dersGun = new DersGunleri
                {
                    GrupDersId = yeniDers.GrupDersId,
                    Gun = gunDto.Gun,
                    BaslangicSaati = gunDto.BaslangicSaati,
                    BitisSaati = gunDto.BitisSaati
                };
                _context.DersGunleri.Add(dersGun);
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Grup dersi başarıyla oluşturuldu.", grupDersId = yeniDers.GrupDersId });
        }

        // PUT: api/admin/GrupDers/grup-ders/{id}
        [HttpPut("grup-ders/{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] GrupDersUpdateDto dto)
        {
            var ders = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .FirstOrDefaultAsync(g => g.GrupDersId == id);

            if (ders == null) return NotFound(new { success = false, message = "Ders bulunamadı." });

            ders.DersIsmi = dto.DersIsmi;
            ders.Tarih = dto.Tarih;
            ders.Saat = dto.Saat;
            ders.MaxKatilimci = dto.MaxKatilimci;
            ders.Aciklama = dto.Aciklama;
            ders.UpdatedAt = DateTime.Now;

            _context.DersGunleri.RemoveRange(ders.DersGunleri);

            ders.DersGunleri = dto.DersGunleri.Select(g => new DersGunleri
            {
                Gun = g.Gun,
                BaslangicSaati = g.BaslangicSaati,
                BitisSaati = g.BitisSaati,
                GrupDersId = id
            }).ToList();

            await _context.SaveChangesAsync();

            return Ok(new { success = true, message = "Ders başarıyla güncellendi." });
        }

        // DELETE: api/admin/GrupDers/grup-ders/{id}
        [HttpDelete("grup-ders/{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var ders = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .FirstOrDefaultAsync(g => g.GrupDersId == id);

            if (ders == null) return NotFound(new { success = false, message = "Ders bulunamadı." });

            var katilimlar = await _context.DersKatilim
                .Where(k => k.DersId == id)
                .ToListAsync();

            if (katilimlar.Any()) _context.DersKatilim.RemoveRange(katilimlar);

            var dersAntrenorleri = await _context.DersAntrenor
                .Where(da => da.DersId == id)
                .ToListAsync();

            if (dersAntrenorleri.Any()) _context.DersAntrenor.RemoveRange(dersAntrenorleri);

            _context.DersGunleri.RemoveRange(ders.DersGunleri);

            _context.GrupDersleri.Remove(ders);

            await _context.SaveChangesAsync();

            return Ok(new { success = true, message = "Ders ve tüm ilişkili veriler başarıyla silindi." });
        }
    }
}
