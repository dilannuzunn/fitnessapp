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
    [Route("api/[controller]")]
    public class RandevularController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public RandevularController(FitnessDbContext context)
        {
            _context = context;
        }
        /*
        [HttpGet("dersler")]
        public async Task<IActionResult> GetDersler()
        {
            var dersler = await _context.randevular
                .Include(r => r.Antrenor)
                .OrderByDescending(r => r.baslangic_zamani)
                .Select(r => new
                {
                    r.randevu_id,
                    r.antrenor_id,
                    AntrenorAd = r.Antrenor.ad,
                    AntrenorSoyad = r.Antrenor.soyad,
                    r.baslangic_zamani,
                    r.bitis_zamani,
                    Tur = r.tur,
                    Durum = r.durum
                })
                .ToListAsync();

            return Ok(dersler);
        }
        */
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
                antrenor_id = dto.AntrenorId,
                baslangic_zamani = dto.BaslangicZamani,
                bitis_zamani = dto.BitisZamani,
                tur = randevu_tur_enum.ozel,
                durum = randevu_durum_enum.beklemede,
                olusturma_tarihi = DateTime.UtcNow,
                Antrenor = antrenor
            };

            _context.randevular.Add(randevu);
            await _context.SaveChangesAsync();


            var randevuuye = new Randevuuye
            {
                RandevuId = randevu.randevu_id,
                UyeId = dto.UyeId
            };
            _context.RandevuUye.Add(randevuuye);
            await _context.SaveChangesAsync();

            return Ok(new { RandevuId = randevu.randevu_id, Message = "Özel ders planlandı." });
        }

        [HttpPost("grupdersler")]
        public async Task<IActionResult> CreateGrupDers([FromBody] GrupDersDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var uygunGunler = await _context.AntrenorCalismaGunleri
                .Where(x => x.AntrenorId == dto.AntrenorId &&
                            dto.Gunler.Contains(x.Gun) &&
                            !x.Dolu)
                .Select(x => x.Gun)
                .ToListAsync();

            if (uygunGunler.Count != dto.Gunler.Count)
                return BadRequest("Antrenör seçilen günlerde uygun değil.");


            var ders = new Dersler
            {
                DersAdi = dto.DersAdi,
                Kapasite = dto.Kapasite
            };
            _context.Dersler.Add(ders);
            await _context.SaveChangesAsync();


            _context.DersAntrenor.Add(new DersAntrenor
            {
                DersId = ders.DersId,
                AntrenorId = dto.AntrenorId
            });
            await _context.SaveChangesAsync();

            foreach (var gun in dto.Gunler)
            {
                _context.DersGunleri.Add(new DersGunleri
                {
                    DersId = ders.DersId,
                    Gun = gun,
                    BaslangicSaati = dto.BaslangicSaati,
                    BitisSaati = dto.BitisSaati
                });

                var gunKayit = await _context.AntrenorCalismaGunleri
                    .FirstOrDefaultAsync(a => a.AntrenorId == dto.AntrenorId && a.Gun == gun);

                if (gunKayit != null)
                    gunKayit.Dolu = true;
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                dersId = ders.DersId,
                ders.DersAdi,
                dto.Kapasite,
                Gunler= dto.Gunler,
                AntrenorId = dto.AntrenorId
            });
        }

        [HttpPut("iptal/{randevuId}")]
        public async Task<IActionResult> IptalDers(int randevuId, [FromQuery] int antrenorId)
        {

            var ders = await _context.randevular.FindAsync(randevuId);
            if (ders == null)
                return NotFound("Ders bulunamadı.");


            if (ders.antrenor_id != antrenorId)
                return Forbid("Sadece kendi verdiğiniz dersi iptal edebilirsiniz.");

            ders.durum = randevu_durum_enum.iptal;

            _context.randevular.Update(ders);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Ders iptal edildi.", RandevuId = ders.randevu_id });
        }

        [HttpGet("grupdersler")]
        public async Task<IActionResult> GetGrupDersler()
        {
            try
            {
                var grupDersler = await _context.Dersler
                    .Include(d => d.DersAntrenorList)
                        .ThenInclude(da => da.Antrenor)
                    .Select(d => new
                    {
                        DersId = d.DersId,
                        DersAdi = d.DersAdi,
                        Kapasite = d.Kapasite,
                        Antrenor = d.DersAntrenorList.FirstOrDefault() != null ?
                            d.DersAntrenorList.FirstOrDefault()!.Antrenor!.ad + " " +
                            d.DersAntrenorList.FirstOrDefault()!.Antrenor!.soyad : "Belirsiz",
                        AntrenorId = d.DersAntrenorList.FirstOrDefault() != null ?
                            d.DersAntrenorList.FirstOrDefault()!.AntrenorId : 0,
                        Gunler = _context.DersGunleri
                            .Where(dg => dg.DersId == d.DersId)
                            .Select(dg => new
                            {
                                Gun = dg.Gun,
                                BaslangicSaati = dg.BaslangicSaati,
                                BitisSaati = dg.BitisSaati
                            })
                            .ToList()
                    })
                    .ToListAsync();

                return Ok(grupDersler);
            }
            catch (Exception ex)
            {
                return BadRequest($"Grup dersleri getirilirken hata oluştu: {ex.Message}");
            }
        }

    }
}
