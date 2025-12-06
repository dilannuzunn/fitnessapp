using FitnessApp.Data;
using FitnessApp.Models;
using FitnessApp.Services;
using static FitnessApp.Enums.Enums;

[ApiController]
[Route("api/kullanici/[controller]")]
public class KullaniciController : ControllerBase
{
    private readonly IUserProfileService _profileService;
    private readonly FitnessDbContext _context;

    public KullaniciController(IUserProfileService profileService, FitnessDbContext context)
    {
        _profileService = profileService;
        _context = context;
    }
    [HttpGet("anasayfa-profile")]
    public async Task<IActionResult> GetAnasayfaProfile()
    {
        var user = HttpContext.Items["User"] as Kullanici;

        if (user == null)
            return Unauthorized("Geçersiz veya eksik token.");

        var result = await _profileService.GetUserProfileAsync(user);

        return Ok(result);
    }

    [HttpGet("profil")]
    public async Task<IActionResult> GetProfil()
    {
        var user = HttpContext.Items["User"] as Kullanici;

        if (user == null)
            return Unauthorized("Geçersiz token.");

        if (user.rol == rol_tipi.uye)
        {
            var sonOlcum = await _context.Olcumler
                .Where(o => o.KullaniciId == user.kullanici_id)
                .OrderByDescending(o => o.Tarih)
                .FirstOrDefaultAsync();

            var abonelik = await _context.Abonelikler
                .Include(a => a.Paket)
                .Where(a => a.KullaniciId == user.kullanici_id &&
                            a.durum == abonelik_durum_enum.aktif)
                .OrderByDescending(a => a.BitisTarihi)
                .FirstOrDefaultAsync();

            int kalanGun = 0;
            if (abonelik != null)
            {
                kalanGun = (abonelik.BitisTarihi.Date - DateTime.UtcNow.Date).Days;
                if (kalanGun < 0) kalanGun = 0;
            }

            int yas = 0;
            if (user.dogum_tarihi.HasValue)
            {
                yas = DateTime.Today.Year - user.dogum_tarihi.Value.Year;
                if (user.dogum_tarihi.Value.Date > DateTime.Today.AddYears(-yas))
                    yas--;
            }

            return Ok(new
            {
                Ad = user.ad,
                Soyad = user.soyad,
                Email = user.email,
                Telefon = user.telefon,
                Cinsiyet = user.cinsiyet.ToString(),
                Yas = yas,

                Boy = sonOlcum?.Boy,
                Kilo = sonOlcum?.Kilo,

                PaketAdi = abonelik?.Paket?.paket_adi,
                BitişTarihi = abonelik?.BitisTarihi,
                KalanGun = kalanGun
            });
        }
        if (user.rol == rol_tipi.antrenor)
        {
            var ant = await _context.AntrenorBilgiler
                .Include(a => a.AntrenorUzmanliklar)
                    .ThenInclude(au => au.Uzmanlik)
                .FirstOrDefaultAsync(a => a.antrenor_id == user.kullanici_id);

            if (ant == null)
                return NotFound("Antrenör bilgisi bulunamadı.");

            return Ok(new
            {
                Ad = user.ad,
                Soyad = user.soyad,
                Email = user.email,
                Telefon = user.telefon,
                DogumTarihi = user.dogum_tarihi,

                SaatlikUcret = ant.saatlik_ucret,
                DeneyimYili = ant.deneyim_yili,

                Uzmanliklar = ant.AntrenorUzmanliklar?
                    .Where(u => u.Uzmanlik != null)
                    .Select(u => u.Uzmanlik.Adi)
                    .ToList(),

                SertifikaYolu = ant.sertifika_yolu
            });
        }

        return BadRequest("Bilinmeyen rol.");
    }
    

    }

