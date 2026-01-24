using FitnessApp.Data;
using backend.Models;
using static FitnessApp.Enums.Enums;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FitnessApp.Controllers.Antrenor
{
    [Route("api/antrenor/[controller]")]
    [ApiController]
    public class OzelDersController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public OzelDersController(FitnessDbContext context)
        {
            _context = context;
        }
        [HttpGet("ozel-derslerim")]
        public async Task<IActionResult> GetOzelDerslerim()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized("Token geçersiz.");

            var antrenorId = user.kullanici_id;

            var query = await _context.randevular
                .Where(r => r.AntrenorId == antrenorId)
                .Include(r => r.Antrenor)
                .Include(r => r.Randevuuye)
                    .ThenInclude(ru => ru.Uye)
                .ToListAsync();

            var result = query.Select(r => new
            {
                RandevuId = r.RandevuId,
                Baslangic = r.BaslangicZamani,
                Bitis = r.BitisZamani,
                Antrenor = $"{user.ad} {user.soyad}",
                Uye = r.Randevuuye?.Uye != null
                        ? $"{r.Randevuuye.Uye.ad} {r.Randevuuye.Uye.soyad}"
                        : null,
                Durum = r.Durum
            }).ToList();

            return Ok(result);
        }
        [HttpGet("planlanmis")]
        public async Task<IActionResult> GetPlanlanmisOzelDerslerim()
        {
            var user = HttpContext.Items["User"] as Kullanici;
            
            if (user == null)
                return Unauthorized("Token geçersiz.");

            int antrenorId = user.kullanici_id;

            var list = await _context.randevular
                .Where(r =>
                    r.AntrenorId == antrenorId &&
                    r.Durum == randevu_durum_enum.beklemede)
                .Include(r => r.Randevuuye).ThenInclude(ru => ru.Uye)
                .ToListAsync();

            var result = list.Select(r => new
            {
                RandevuId = r.RandevuId,
                Baslangic = r.BaslangicZamani,
                Bitis = r.BitisZamani,
                Antrenor = $"{user.ad} {user.soyad}",
                Uye = r.Randevuuye?.Uye != null
                    ? $"{r.Randevuuye.Uye.ad} {r.Randevuuye.Uye.soyad}"
                    : null,
                Durum = r.Durum
            }).ToList();

            return Ok(result);
        }

        [HttpGet("tamamlanan")]
        public async Task<IActionResult> GetTamamlananOzelDerslerim()
        {
            var user = HttpContext.Items["User"] as Kullanici;
            if (user == null)
                return Unauthorized("Token geçersiz.");

            int antrenorId = user.kullanici_id;

            var list = await _context.randevular
                .Where(r =>
                    r.AntrenorId == antrenorId &&
                    r.Durum == randevu_durum_enum.onaylandi)
                .Include(r => r.Randevuuye).ThenInclude(ru => ru.Uye)
                .ToListAsync();

            var result = list.Select(r => new
            {
                RandevuId = r.RandevuId,
                Baslangic = r.BaslangicZamani,
                Bitis = r.BitisZamani,
                Antrenor = $"{user.ad} {user.soyad}",
                Uye = r.Randevuuye?.Uye != null
                    ? $"{r.Randevuuye.Uye.ad} {r.Randevuuye.Uye.soyad}"
                    : null,
                Durum = r.Durum
            });

            return Ok(result);
        }
        [HttpPatch("randevu-cevapla/{id}")]
        public async Task<IActionResult> RandevuCevapla(int id, [FromBody] bool onaylandiMi)
        {
            var user = HttpContext.Items["User"] as Kullanici;
            if (user == null || user.rol != rol_tipi.antrenor)
                return Unauthorized("Yetkiniz yok.");

            var antrenorId = user.kullanici_id;

            // 1. Randevuyu bul (Sadece bu antrenöre ait ve beklemede olan randevu)
            var randevu = await _context.randevular
                .FirstOrDefaultAsync(r => r.RandevuId == id && r.AntrenorId == antrenorId);

            if (randevu == null)
                return NotFound("Randevu kaydı bulunamadı.");

            if (randevu.Durum != randevu_durum_enum.beklemede)
                return BadRequest("Bu randevu zaten sonuçlandırılmış (Onaylanmış veya İptal edilmiş).");

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                if (onaylandiMi)
                {
                    // ONAY DURUMU
                    randevu.Durum = randevu_durum_enum.onaylandi;
                }
                else
                {
                    // İPTAL / RED DURUMU
                    randevu.Durum = randevu_durum_enum.iptal;

                    // Randevuya ait müsaitlik slotunu bulup tekrar erişime açıyoruz
                    // Randevular tablosundaki başlangıç zamanı ve antrenör ID ile eşleştirme yapıyoruz
                    var slot = await _context.AntrenorMusaitlikPlanlamalari
                        .FirstOrDefaultAsync(s => s.AntrenorId == antrenorId &&
                                                 s.Tarih.Date == randevu.BaslangicZamani.Date &&
                                                 s.BaslangicSaati == randevu.BaslangicZamani.TimeOfDay);

                    if (slot != null)
                    {
                        slot.DoluMu = false; // Diğer üyeler artık bu saati tekrar görebilir
                    }
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    success = true,
                    message = onaylandiMi ? "Randevu onaylandı." : "Randevu reddedildi ve saat dilimi tekrar boşa çıkarıldı."
                });
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, "İşlem sırasında bir hata oluştu.");
            }
        }
        [HttpPatch("randevu-iptal/{id}")]
        public async Task<IActionResult> RandevuIptal(int id)
        {
            var user = HttpContext.Items["User"] as Kullanici;
            if (user == null || user.rol != rol_tipi.antrenor)
                return Unauthorized("Yetkiniz yok.");

            var antrenorId = user.kullanici_id;

            var randevu = await _context.randevular
                .FirstOrDefaultAsync(r => r.RandevuId == id && r.AntrenorId == antrenorId);

            if (randevu == null)
                return NotFound("Randevu kaydı bulunamadı.");

            if (randevu.Durum == randevu_durum_enum.iptal)
                return BadRequest("Bu randevu zaten iptal edilmiş.");

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                randevu.Durum = randevu_durum_enum.iptal;
                var slot = await _context.AntrenorMusaitlikPlanlamalari
                    .FirstOrDefaultAsync(s => s.AntrenorId == antrenorId &&
                                             s.Tarih.Date == randevu.BaslangicZamani.Date &&
                                             s.BaslangicSaati == randevu.BaslangicZamani.TimeOfDay);

                if (slot != null)
                {
                    slot.DoluMu = false; 
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new { success = true, message = "Randevu iptal edildi ve saat dilimi tekrar boşa çıkarıldı." });
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, "İptal işlemi sırasında bir hata oluştu.");
            }
        }
    }
}