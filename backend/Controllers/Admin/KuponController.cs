using FitnessApp.Data;
using FitnessApp.Helpers;
using backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/admin/[controller]")]
    public class KuponController : ControllerBase
    {
        private readonly FitnessDbContext _context;
        private readonly AuthHelper _authHelper;

        public KuponController(FitnessDbContext context, AuthHelper authHelper)
        {
            _context = context;
            _authHelper = authHelper;
        }

        [HttpGet]
        public async Task<IActionResult> GetKuponLimit()
        {
            var kupon = await _context.Set<KuponLimit>().FirstOrDefaultAsync();
            if (kupon == null)
                return NotFound(new { message = "Kupon limiti bulunamadı." });

            return Ok(new
            {
                kupon.LimitId,
                kupon.LimitGün,
                kupon.EkSüre,
                kupon.KBaslik,
                kupon.KAciklama,
                kupon.KAktifMi
            });
        }
        [AdminAuthorize]
[HttpPost("tanımla/{userId}")]
public async Task<IActionResult> DefineCoupon(int userId)
{
    
    var uye = await _context.kullanici.FindAsync(userId);
    if (uye == null)
        return NotFound(new { message = "Üye bulunamadı." });

    
    var kuponLimit = await _context.KuponLimit
        .Where(x => x.KAktifMi)
        .FirstOrDefaultAsync();

    if (kuponLimit == null)
        return BadRequest(new { message = "Aktif kupon limiti tanımlı değil." });

   
    var gelmeSayisi = await _context.SalonGirisCikislar
        .Where(x => x.KullaniciId == userId &&
                    x.Durum == giris_durum_enum.cikis)
        .CountAsync();

    
    if (gelmeSayisi < kuponLimit.LimitGün)
    {
        return BadRequest(new
        {
            message = $"Üyenin mevcut gelme sayısı: {gelmeSayisi}. " +
                      $"Kupon için gereken gelme sayısı: {kuponLimit.LimitGün}."
        });
    }

    
    var aktifKuponVarMi = await _context.Kuponlar
        .AnyAsync(k => k.KullaniciId == userId && k.Aktif);

    if (aktifKuponVarMi)
        return BadRequest(new { message = "Üyenin zaten aktif bir kuponu var." });

    
    var couponCode = $"FIT-{Guid.NewGuid():N}"
        .Substring(0, 12)
        .ToUpper();

    var kupon = new Kupon
    {
        KullaniciId = userId,
        KuponKodu = couponCode,
        BaslangicTarihi = DateTime.Now,
        BitisTarihi = DateTime.Now.AddDays(kuponLimit.EkSüre),
        Aktif = true,
        OlusturmaTarihi = DateTime.Now
    };

    _context.Kuponlar.Add(kupon);
    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Kupon başarıyla tanımlandı.",
        couponCode,
        gerekenGelme = kuponLimit.LimitGün,
        mevcutGelme = gelmeSayisi
    });
}

        [AdminAuthorize]
        [HttpGet("kazananlar")]
        public async Task<IActionResult> GetKuponKazananlar()
        {
            var kazananlar = await _context.Kuponlar
                .Include(k => k.Kullanici)
                .OrderByDescending(k => k.OlusturmaTarihi)
                .Select(k => new
                {
                    kuponId = k.KuponId,
                    kullaniciId = k.KullaniciId,
                    adSoyad = k.Kullanici.ad + " " + k.Kullanici.soyad,
                    kuponKodu = k.KuponKodu,
                    baslangicTarihi = k.BaslangicTarihi,
                    bitisTarihi = k.BitisTarihi,
                    aktif = k.Aktif
                })
                .ToListAsync();

            return Ok(kazananlar);
        }

        [HttpGet("benim-kuponlarim")]
        public async Task<IActionResult> GetMyKupons()
        {
            var userId = int.Parse(User.FindFirst("userId")?.Value ?? "0");
            if (userId == 0)
                return Unauthorized();
            
            var kupons = await _context.Kuponlar
                .Where(k => k.KullaniciId == userId)
                .Select(k => new
                {
                    kuponId = k.KuponId,
                    kullaniciId = k.KullaniciId,
                    kuponKodu = k.KuponKodu,
                    baslangicTarihi = k.BaslangicTarihi,
                    bitisTarihi = k.BitisTarihi,
                    aktif = k.Aktif
                })
                .ToListAsync();
            
            var limitData = await _context.Set<KuponLimit>()
                .Select(l => new { l.LimitGün })
                .FirstOrDefaultAsync();

            // Üyenin toplam giriş sayısını getir
            var girişSayisi = await _context.SalonGirisCikislar
                .Where(s => s.KullaniciId == userId)
                .CountAsync();
            
            return Ok(new
            {
                kupons,
                limitGun = limitData?.LimitGün ?? 100,
                girişSayisi
            });
        }


        [AdminAuthorize]
        [HttpPut]
        public async Task<IActionResult> UpdateKuponLimit([FromBody] KuponLimitDto dto)
        {
            var kupon = await _context.Set<KuponLimit>().FirstOrDefaultAsync();

            if (kupon == null)
            {
                kupon = new KuponLimit
                {
                    KBaslik = dto.KBaslik,
                    KAciklama = dto.KAciklama,
                    KAktifMi = dto.KAktifMi,
                    LimitGün = dto.GelmeSayisi,
                    EkSüre = dto.EkSure
                };
                _context.Set<KuponLimit>().Add(kupon);
            }
            else
            {
                kupon.LimitGün = dto.GelmeSayisi;
                kupon.EkSüre = dto.EkSure;
                kupon.KBaslik = dto.KBaslik;
                kupon.KAciklama = dto.KAciklama;
                kupon.KAktifMi = dto.KAktifMi;
            }

            await _context.SaveChangesAsync();

            return Ok(new 
            { 
                message = "Kupon limiti başarıyla güncellendi.", 
                kupon = new { kupon.LimitId, kupon.LimitGün, kupon.EkSüre } 
            });
        }
    }
}
