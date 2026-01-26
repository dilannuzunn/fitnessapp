using backend.Models;
using FitnessApp.Data;
using FitnessApp.Dto;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers.Uye
{
    [Route("api/uye/telafi-dersler")]
    [ApiController]
    public class TelafiDerslerController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public TelafiDerslerController(FitnessDbContext context)
        {
            _context = context;
        }

        // Üyenin telafi haklarını listele
        [HttpGet]
        public async Task<IActionResult> GetUyeTelafiDersler()
        {
            if (HttpContext.Items["User"] is not Kullanici user || user.rol != rol_tipi.uye)
                return Unauthorized();

            var telafiler = await _context.TelafiDersler
                .Where(t => t.UyeId == user.kullanici_id)
                .Include(t => t.OrijinalDers)
                .Include(t => t.YeniRandevu)
                .AsNoTracking()
                .ToListAsync();

            var response = new
            {
                Bekleyenler = telafiler
                    .Where(t => !t.KullandildiMi
                             && t.YeniRandevuId == null
                             && t.SonKullanimSuresi >= DateTime.Now)
                    .Select(MapToDto)
                    .ToList(),

                Planlananlar = telafiler
                    .Where(t => t.YeniRandevuId != null
                             && t.YeniRandevu != null
                             && t.YeniRandevu.Durum == randevu_durum_enum.beklemede)
                    .Select(MapToDto)
                    .ToList(),

                Tamamlananlar = telafiler
                    .Where(t => t.KullandildiMi || t.SonKullanimSuresi < DateTime.Now)
                    .Select(MapToDto)
                    .ToList()
            };

            return Ok(response);
        }

        // Üye telafi için gün/saat seçer → Planlandı olur
        [HttpPost("planla/{telafiId}")]
        public async Task<IActionResult> TelafiPlanla(int telafiId, [FromBody] TelafiPlanlaDto dto)
        {
            if (HttpContext.Items["User"] is not Kullanici user || user.rol != rol_tipi.uye)
                return Unauthorized();

            var telafi = await _context.TelafiDersler
                .Include(t => t.OrijinalDers)
                .FirstOrDefaultAsync(t => t.TelafiDerslerId == telafiId && t.UyeId == user.kullanici_id);

            if (telafi == null)
                return NotFound("Telafi kaydı bulunamadı.");

            if (telafi.KullandildiMi || telafi.SonKullanimSuresi < DateTime.Now)
                return BadRequest("Bu telafi hakkı artık kullanılamaz.");

            // Yeni randevu oluştur
            var yeniRandevu = new Randevular
            {
                AntrenorId = telafi.OrijinalDers.AntrenorId,
                BaslangicZamani = dto.BaslangicZamani,
                BitisZamani = dto.BitisZamani,
                Tur = telafi.OrijinalDers.Tur,
                Durum = randevu_durum_enum.beklemede,
                OlusturmaTarihi = DateTime.Now
            };

            _context.randevular.Add(yeniRandevu);
            await _context.SaveChangesAsync();

            // Telafi tablosuna YeniRandevuId ekle
            telafi.YeniRandevuId = yeniRandevu.RandevuId;
            await _context.SaveChangesAsync();

            // Ara tabloya ekle: Randevuuye
            var randevuUye = new Randevuuye
            {
                RandevuId = yeniRandevu.RandevuId,
                UyeId = user.kullanici_id
            };
            _context.RandevuUye.Add(randevuUye);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Telafi dersi planlandı, antrenör onayı bekleniyor." });
        }

        // DTO'ya dönüştürme
        private TelafiDersDto MapToDto(TelafiDersler t)
        {
            return new TelafiDersDto
            {
                TelafiId = t.TelafiDerslerId,
                DersTuru = t.OrijinalDers?.Tur,
                IptalTarihi = t.OrijinalDers?.BaslangicZamani,
                IptalSaati = t.OrijinalDers != null
                    ? $"{t.OrijinalDers.BaslangicZamani:HH:mm} - {t.OrijinalDers.BitisZamani:HH:mm}"
                    : null,
                YeniRandevuId = t.YeniRandevuId,
                YeniTarih = t.YeniRandevu?.BaslangicZamani,
                YeniSaat = t.YeniRandevu != null
                    ? $"{t.YeniRandevu.BaslangicZamani:HH:mm} - {t.YeniRandevu.BitisZamani:HH:mm}"
                    : null,
                SonKullanimTarihi = t.SonKullanimSuresi,
                KullanildiMi = t.KullandildiMi
            };
        }
    }
}
