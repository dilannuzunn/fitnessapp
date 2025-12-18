using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using static FitnessApp.Enums.Enums;
using FitnessApp.Dto;
using fitnessApp.Models;
using FitnessApp.Models;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/admin/[controller]")]
    public class RandevularController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public RandevularController(FitnessDbContext context)
        {
            _context = context;
        }
        [HttpGet("ozel-ders")]
        public async Task<IActionResult> GetOzelDersler()
        {
            var list = await _context.randevular
                .Where(r => r.Tur == randevu_tur_enum.ozel)
                .Include(r => r.Antrenor)
                .Include(r => r.Randevuuye)
                    .ThenInclude(ru => ru.Uye)
                .OrderByDescending(r => r.BaslangicZamani)
                .Select(r => new
                {
                    id = r.RandevuId,
                    date = r.BaslangicZamani.Date,
                    time = r.BaslangicZamani.ToString("HH:mm"),

                    room = (string?)null, // 🔥 salon şimdilik YOK

                    member = r.Randevuuye != null && r.Randevuuye.Uye != null
                        ? r.Randevuuye.Uye.ad + " " + r.Randevuuye.Uye.soyad
                        : null,

                    memberPhone = r.Randevuuye != null && r.Randevuuye.Uye != null
                        ? r.Randevuuye.Uye.telefon
                        : null,

                    trainer = r.Antrenor != null
                        ? r.Antrenor.ad + " " + r.Antrenor.soyad
                        : null,

                    status = r.Durum.ToString()
                })
                .ToListAsync();

            return Ok(list);
        }

        [HttpPost("ozel-ders")]
        public async Task<IActionResult> CreateOzelDers([FromBody] RandevuDto dto)
        {
            var antrenor = await _context.kullanici.FindAsync(dto.AntrenorId);
            var uye = await _context.kullanici.FindAsync(dto.UyeId);
            var salon = await _context.Salonlar.FindAsync(dto.SalonId);

            if (antrenor == null || uye == null || salon == null)
                return BadRequest("Geçersiz antrenör, üye veya salon.");

            var randevu = new Randevular
            {
                AntrenorId = dto.AntrenorId,
                BaslangicZamani = dto.BaslangicZamani,
                BitisZamani = dto.BitisZamani,
                Tur = randevu_tur_enum.ozel,
                Durum = randevu_durum_enum.beklemede,
                OlusturmaTarihi = DateTime.Now,
                Antrenor = antrenor
            };

            _context.randevular.Add(randevu);
            await _context.SaveChangesAsync();


            var randevuuye = new Randevuuye
            {
                RandevuId = randevu.RandevuId,
                UyeId = dto.UyeId
            };
            _context.RandevuUye.Add(randevuuye);
            await _context.SaveChangesAsync();

            return Ok(new { RandevuId = randevu.RandevuId, Message = "Özel ders planlandı." });
        }
        [HttpGet("{randevuId}")]
        public async Task<IActionResult> GetRandevu(int randevuId)
        {
            var randevu = await _context.randevular
                .Include(r => r.Antrenor)
                .Include(r => r.Randevuuye)
                    .ThenInclude(ru => ru.Uye)
                .FirstOrDefaultAsync(r => r.RandevuId == randevuId);

            if (randevu == null)
                return NotFound("Randevu bulunamadı.");

            var response = new
            {
                RandevuId = randevu.RandevuId,
                Baslangic = randevu.BaslangicZamani,
                Bitis = randevu.BitisZamani,
                Antrenor = randevu.Antrenor != null
                    ? $"{randevu.Antrenor.ad} {randevu.Antrenor.soyad}"
                    : null,
                Uye = randevu.Randevuuye?.Uye != null
                    ? $"{randevu.Randevuuye.Uye.ad} {randevu.Randevuuye.Uye.soyad}"
                    : null,
                Durum = randevu.Durum.ToString()
            };

            return Ok(response);
        }



        [HttpPut("iptal/{randevuId}")]
        public async Task<IActionResult> IptalDers(int randevuId, [FromQuery] int antrenorId)
        {

            var ders = await _context.randevular.FindAsync(randevuId);
            if (ders == null)
                return NotFound("Ders bulunamadı.");


            if (ders.AntrenorId != antrenorId)
                return Forbid("Sadece kendi verdiğiniz dersi iptal edebilirsiniz.");

            ders.Durum = randevu_durum_enum.iptal;

            _context.randevular.Update(ders);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Ders iptal edildi.", RandevuId = ders.RandevuId });
        }
        [HttpGet("hepsi")]
        public async Task<IActionResult> GetAllRandevular()
        {
            var list = await _context.randevular
                .Include(r => r.Antrenor)
                .Include(r => r.Randevuuye)
                    .ThenInclude(ru => ru.Uye)
                .Select(r => new
                {
                    RandevuId = r.RandevuId,
                    Baslangic = r.BaslangicZamani,
                    Bitis = r.BitisZamani,
                    AntrenorAd = r.Antrenor.ad,
                    AntrenorSoyad = r.Antrenor.soyad,
                    UyeAd = r.Randevuuye.Uye.ad,
                    UyeSoyad = r.Randevuuye.Uye.soyad,
                    Durum = r.Durum
                })
                .ToListAsync();

            var result = list.Select(x => new
            {
                x.RandevuId,
                x.Baslangic,
                x.Bitis,
                Antrenor = $"{x.AntrenorAd} {x.AntrenorSoyad}",
                Uye = $"{x.UyeAd} {x.UyeSoyad}",
                x.Durum
            });

            return Ok(result);
        }


        [HttpGet("iptal")]
        public async Task<IActionResult> GetIptalRandevular()
        {
            var list = await _context.randevular
                .Where(r => r.Durum == randevu_durum_enum.iptal)
                .Include(r => r.Antrenor)
                .Include(r => r.Randevuuye)
                    .ThenInclude(ru => ru.Uye)
                .Select(r => new
                {
                    RandevuId = r.RandevuId,
                    Baslangic = r.BaslangicZamani,
                    Bitis = r.BitisZamani,
                    Antrenor = $"{r.Antrenor.ad} {r.Antrenor.soyad}",
                    Uye = $"{r.Randevuuye.Uye.ad} {r.Randevuuye.Uye.soyad}",
                    Durum = r.Durum
                })
                .ToListAsync();

            return Ok(list);
        }
        [HttpGet("onaylandi")]
        public async Task<IActionResult> GetOnayliRandevular()
        {
            var list = await _context.randevular
                .Where(r => r.Durum == randevu_durum_enum.onaylandi)
                .Include(r => r.Antrenor)
                .Include(r => r.Randevuuye)
                    .ThenInclude(ru => ru.Uye)
                .Select(r => new
                {
                    RandevuId = r.RandevuId,
                    Baslangic = r.BaslangicZamani,
                    Bitis = r.BitisZamani,
                    Antrenor = $"{r.Antrenor.ad} {r.Antrenor.soyad}",
                    Uye = $"{r.Randevuuye.Uye.ad} {r.Randevuuye.Uye.soyad}",
                    Durum = r.Durum
                })
                .ToListAsync();

            return Ok(list);
        }
        [HttpGet("beklemede")]
        public async Task<IActionResult> GetPlanliRandevular()
        {
            var list = await _context.randevular
                .Where(r => r.Durum == randevu_durum_enum.beklemede) // planlandı karşılığı buysa
                .Include(r => r.Antrenor)
                .Include(r => r.Randevuuye)
                    .ThenInclude(ru => ru.Uye)
                .Select(r => new
                {
                    RandevuId = r.RandevuId,
                    Baslangic = r.BaslangicZamani,
                    Bitis = r.BitisZamani,
                    Antrenor = $"{r.Antrenor.ad} {r.Antrenor.soyad}",
                    Uye = $"{r.Randevuuye.Uye.ad} {r.Randevuuye.Uye.soyad}",
                    Durum = r.Durum
                })
                .ToListAsync();

            return Ok(list);
        }



    }
}