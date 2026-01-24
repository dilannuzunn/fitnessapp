using FitnessApp.Data;
using backend.Models;
using static FitnessApp.Enums.Enums;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Globalization;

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

        // Genel ders listesi (Kısa özet)
        [HttpGet("ozel-derslerim")]
        public async Task<IActionResult> GetOzelDerslerim()
        {
            if (HttpContext.Items["User"] is not Kullanici user)
                return Unauthorized("Token geçersiz.");

            var query = await _context.randevular
                .Where(r => r.AntrenorId == user.kullanici_id)
                .Include(r => r.Randevuuye)
                    .ThenInclude(ru => ru.Uye)
                .OrderByDescending(r => r.BaslangicZamani)
                .ToListAsync();

            var result = query.Select(r => MapToDto(r, user)).ToList();
            return Ok(result);
        }

        // 1. BEKLEYENLER (Onay Bekleyen Talepler)
        [HttpGet("planlanmis")]
        public async Task<IActionResult> GetPlanlanmisOzelDerslerim()
        {
            if (HttpContext.Items["User"] is not Kullanici user)
                return Unauthorized();

            var list = await _context.randevular
                .Where(r => r.AntrenorId == user.kullanici_id && r.Durum == randevu_durum_enum.beklemede)
                .Include(r => r.Randevuuye).ThenInclude(ru => ru.Uye)
                .OrderBy(r => r.BaslangicZamani)
                .ToListAsync();

            return Ok(list.Select(r => MapToDto(r, user)).ToList());
        }

        // 2. TAMAMLANAN / ONAYLANANLAR (Gelecek Dersler)
        [HttpGet("tamamlanan")]
        public async Task<IActionResult> GetTamamlananOzelDerslerim()
        {
            if (HttpContext.Items["User"] is not Kullanici user)
                return Unauthorized();

            var list = await _context.randevular
                .Where(r => r.AntrenorId == user.kullanici_id && r.Durum == randevu_durum_enum.onaylandi)
                .Include(r => r.Randevuuye).ThenInclude(ru => ru.Uye)
                .OrderBy(r => r.BaslangicZamani)
                .ToListAsync();

            return Ok(list.Select(r => MapToDto(r, user)).ToList());
        }

        // Randevu Onaylama veya Reddetme (Yeni Slot Yapısına Uygun)
        [HttpPatch("randevu-cevapla/{id}")]
        public async Task<IActionResult> RandevuCevapla(int id, [FromBody] bool onaylandiMi)
        {
            if (HttpContext.Items["User"] is not Kullanici user || user.rol != rol_tipi.antrenor)
                return Unauthorized("Yetkiniz yok.");

            var randevu = await _context.randevular
                .FirstOrDefaultAsync(r => r.RandevuId == id && r.AntrenorId == user.kullanici_id);

            if (randevu == null)
                return NotFound("Randevu kaydı bulunamadı.");

            if (randevu.Durum != randevu_durum_enum.beklemede)
                return BadRequest("Bu randevu zaten sonuçlandırılmış.");

            // YENİ MANTIK: 
            // Red durumunda sadece randevuyu 'iptal' yapıyoruz. 
            // Bizim 'Boş Saat' sorgumuz randevular tablosunda 'iptal' olmayanları dolu saydığı için,
            // bu işlem otomatik olarak o saati tekrar üyeler için 'Erişilebilir/Boş' hale getirir.
            
            randevu.Durum = onaylandiMi ? randevu_durum_enum.onaylandi : randevu_durum_enum.iptal;

            // Eğer bu bir telafi dersi ise ve reddedildiyse, telafi hakkını tekrar boşa çıkaralım
            if (!onaylandiMi)
            {
                var telafiHakki = await _context.TelafiDersler.FirstOrDefaultAsync(t => t.YeniRandevuId == id);
                if (telafiHakki != null)
                {
                    telafiHakki.YeniRandevuId = null; // Üye tekrar seçim yapabilsin
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { 
                success = true, 
                message = onaylandiMi ? "Randevu onaylandı." : "Randevu reddedildi. Saat dilimi diğer üyeler için tekrar boşa çıktı." 
            });
        }

        // Mevcut Onaylı Randevuyu İptal Etme
        [HttpPatch("randevu-iptal/{id}")]
        public async Task<IActionResult> RandevuIptal(int id)
        {
            if (HttpContext.Items["User"] is not Kullanici user || user.rol != rol_tipi.antrenor)
                return Unauthorized();

            var randevu = await _context.randevular
                .FirstOrDefaultAsync(r => r.RandevuId == id && r.AntrenorId == user.kullanici_id);

            if (randevu == null) return NotFound();

            randevu.Durum = randevu_durum_enum.iptal;

            // Telafi bağı varsa kopar
            var telafiHakki = await _context.TelafiDersler.FirstOrDefaultAsync(t => t.YeniRandevuId == id);
            if (telafiHakki != null)
            {
                telafiHakki.YeniRandevuId = null;
            }

            await _context.SaveChangesAsync();
            return Ok(new { success = true, message = "Randevu iptal edildi ve saat dilimi boşa çıkarıldı." });
        }


        private object MapToDto(Randevular r, Kullanici antrenor)
        {
            return new
            {
                RandevuId = r.RandevuId,
                Baslangic = r.BaslangicZamani,
                Bitis = r.BitisZamani,
                AntrenorAdSoyad = $"{antrenor.ad} {antrenor.soyad}",
                UyeAdSoyad = r.Randevuuye?.Uye != null ? $"{r.Randevuuye.Uye.ad} {r.Randevuuye.Uye.soyad}" : "Üye Bilgisi Yok",
                Durum = r.Durum.ToString(),
                TarihMetin = r.BaslangicZamani.ToString("dd MMMM yyyy dddd", new CultureInfo("tr-TR")),
                SaatMetin = $"{r.BaslangicZamani:HH:mm} - {r.BitisZamani:HH:mm}"
            };
        }
    }
}