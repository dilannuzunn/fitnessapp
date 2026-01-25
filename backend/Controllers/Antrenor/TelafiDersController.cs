using backend.Models;
using FitnessApp.Data;
using FitnessApp.Dto;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers.Antrenor
{
    [Route("api/antrenor/telafi-dersler")]
    [ApiController]
    public class TelafiDersController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public TelafiDersController(FitnessDbContext context)
        {
            _context = context;
        }

        private TelafiDersDto MapToDto(TelafiDersler t)
        {
            return new TelafiDersDto
            {
                // Kritik: Onay/Red işlemlerinde t.Id (telafi_dersler tablosunun PK'sı) kullanılmalıdır.
                TelafiId = t.TelafiDerslerId, 
                UyeAdSoyad = t.Uye != null ? $"{t.Uye.ad} {t.Uye.soyad}" : "Bilinmeyen Üye",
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
                KullanildiMi = t.KullandildiMi // Modelindeki 'KullandildiMi' ismine sadık kalındı
            };
        }

        [HttpGet("telafi-paneli")]
        public async Task<IActionResult> GetTelafiPaneli()
        {
            if (HttpContext.Items["User"] is not Kullanici user || user.rol != rol_tipi.antrenor)
                return Unauthorized();

            // Tüm telafi süreçlerini ilişkileriyle çekiyoruz
            var telafiSorgusu = await _context.TelafiDersler
                .Include(t => t.Uye)
                .Include(t => t.OrijinalDers)
                .Include(t => t.YeniRandevu)
                .Where(t => t.OrijinalDers.AntrenorId == user.kullanici_id)
                .ToListAsync();

            var response = new AntrenorTelafiPaneliDto
            {
                // 1. BEKLEYENLER: Üye henüz tarih seçmediyse (null veya 0) buraya düşer.
                Bekleyenler = telafiSorgusu
                    .Where(t => (t.YeniRandevuId == null || t.YeniRandevuId == 0) && !t.KullandildiMi)
                    .Select(t => MapToDto(t))
                    .ToList(),

                // 2. PLANLANANLAR: Üye seçim yaptı (ID var) ve randevu 'Beklemede' durumunda.
                Planlananlar = telafiSorgusu
                    .Where(t => t.YeniRandevuId.HasValue && t.YeniRandevu?.Durum == randevu_durum_enum.beklemede)
                    .Select(t => MapToDto(t))
                    .ToList(),

                // 3. TAMAMLANANLAR: Ders onaylandıysa veya telafi hakkı kullanıldıysa buraya düşer.
                Tamamlananlar = telafiSorgusu
                    .Where(t => t.KullandildiMi || (t.YeniRandevuId.HasValue && t.YeniRandevu?.Durum == randevu_durum_enum.onaylandi))
                    .Select(t => MapToDto(t))
                    .ToList()
            };

            return Ok(response);
        }

        [HttpPost("onayla/{telafiId}")]
        public async Task<IActionResult> TelafiOnayla(int telafiId)
        {
            var telafi = await _context.TelafiDersler
                .FirstOrDefaultAsync(t => t.TelafiDerslerId == telafiId);

            if (telafi == null || !telafi.YeniRandevuId.HasValue)
                return NotFound("Telafi kaydı veya seçilen randevu bulunamadı.");

            var yeniRandevu = await _context.randevular.FirstOrDefaultAsync(r => r.RandevuId == telafi.YeniRandevuId.Value);
            if (yeniRandevu == null)
                return NotFound("Seçilen randevu bulunamadı.");

            // Randevuyu aktifleştir ve telafi hakkını kapat
            yeniRandevu.Durum = randevu_durum_enum.onaylandi;
            telafi.KullandildiMi = true;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Telafi dersi onaylandı." });
        }

        [HttpPost("reddet/{telafiId}")]
        public async Task<IActionResult> TelafiReddet(int telafiId)
        {
            var telafi = await _context.TelafiDersler
                .FirstOrDefaultAsync(t => t.TelafiDerslerId == telafiId);

            if (telafi == null || !telafi.YeniRandevuId.HasValue)
                return NotFound("İşlem yapılacak kayıt bulunamadı.");

            var yeniRandevu = await _context.randevular.FirstOrDefaultAsync(r => r.RandevuId == telafi.YeniRandevuId.Value);
            if (yeniRandevu == null)
                return NotFound("Seçilen randevu bulunamadı.");

            // Seçilen geçici randevuyu iptal et ve telafiyi tekrar seçime aç
            yeniRandevu.Durum = randevu_durum_enum.iptal;
            telafi.YeniRandevuId = null;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Seçilen tarih reddedildi, üye yeni seçim yapabilir." });
        }
    }
}