using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Helpers;
using backend.Models;
using FitnessApp.Services;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class KullaniciController : ControllerBase
    {
        private readonly IUserProfileService _profileService;
        private readonly FitnessDbContext _context;
        private readonly FirebaseUploader _firebaseHelper;

        public KullaniciController(IUserProfileService profileService, FitnessDbContext context, FirebaseUploader firebase)
        {
            _profileService = profileService;
            _context = context;
            _firebaseHelper = firebase;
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
                    kalanGun = (abonelik.BitisTarihi.Date - DateTime.Now.Date).Days;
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
                    DogumTarihi = user.dogum_tarihi,
                    Yas = yas,
                    Fotograf = user.Fotograf,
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
                    .Include(a => a.AntrenorCalismaGunleri)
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

                    CalismaGunleri = ant.AntrenorCalismaGunleri?
                        .Where(g => g.Gun != null)
                        .Select(g => g.Gun)
                        .ToList(),

                    SertifikaYolu = ant.sertifika_yolu
                });
            }

            return BadRequest("Bilinmeyen rol.");
        }

        [HttpPut("uye-guncelle")]
        [Consumes("multipart/form-data")] // Form-data kabul ettiğini belirtiyoruz
        public async Task<IActionResult> GuncelleUye([FromForm] UyeProfilUpdateDto dto)
        {
            var user = HttpContext.Items["User"] as Kullanici;
            if (user == null || user.rol != rol_tipi.uye)
                return Unauthorized("Bu işlem sadece üyeler içindir.");

            // Standart Bilgiler
            user.ad = dto.Ad ?? user.ad;
            user.soyad = dto.Soyad ?? user.soyad;
            user.telefon = dto.Telefon ?? user.telefon;
            user.email = dto.Email ?? user.email;
            user.dogum_tarihi = dto.DogumTarihi?.ToUniversalTime() ?? user.dogum_tarihi;
            user.cinsiyet = dto.Cinsiyet ?? user.cinsiyet;

            // 📸 FOTOĞRAF GÜNCELLEME MANTIĞI
            if (dto.Fotograf != null && dto.Fotograf.Length > 0)
            {
                try
                {
                    // 1. Eski fotoğraf varsa Firebase'den sil
                    if (!string.IsNullOrEmpty(user.Fotograf))
                    {
                        try
                        {
                            await _firebaseHelper.DeleteFileAsync(user.Fotograf);
                        }
                        catch (Exception ex) 
                        { 
                            // Silme hatası işlemi durdurmasın, sadece log yap
                            Console.WriteLine($"Eski fotoğraf silme hatası: {ex.Message}");
                        }
                    }

                    // 2. Yeni fotoğrafı yükle
                    using (var stream = dto.Fotograf.OpenReadStream())
                    {
                        string extension = Path.GetExtension(dto.Fotograf.FileName);
                        string fileName = $"uye_{user.kullanici_id}_{Guid.NewGuid()}{extension}";

                        user.Fotograf = await _firebaseHelper.UploadFileAsync(stream, fileName, "profiller/uyeler"); // Standardize: profiller/uyeler
                        Console.WriteLine($"✅ Fotoğraf yüklendi: {user.Fotograf}");
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"❌ Fotoğraf güncelleme hatası: {ex.Message}");
                    return BadRequest(new { message = "Fotoğraf yükleme başarısız.", error = ex.Message });
                }
            }

            // Boy / Kilo Ölçüm Mantığı (Mevcut kodunuzu koruyoruz)
            if (dto.Boy > 0 || dto.Kilo > 0)
            {
                var sonOlcum = await _context.Olcumler
                    .Where(o => o.KullaniciId == user.kullanici_id)
                    .OrderByDescending(o => o.Tarih)
                    .FirstOrDefaultAsync();

                if (sonOlcum == null)
                {
                    _context.Olcumler.Add(new Olcumler
                    {
                        Boy = dto.Boy,
                        Kilo = dto.Kilo,
                        KullaniciId = user.kullanici_id,
                        Tarih = DateTime.Now
                    });
                }
                else
                {
                    if (dto.Boy > 0) sonOlcum.Boy = dto.Boy;
                    if (dto.Kilo > 0) sonOlcum.Kilo = dto.Kilo;
                    sonOlcum.Tarih = DateTime.Now;
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Üye profili güncellendi.", fotoUrl = user.Fotograf });
        }



        [HttpPut("antrenor-guncelle")]
        public async Task<IActionResult> GuncelleAntrenor([FromForm] AntrenorProfilUpdateDto dto)
        {
            var user = HttpContext.Items["User"] as Kullanici;
            if (user == null || user.rol != rol_tipi.antrenor)
                return Unauthorized("Bu işlem sadece antrenörler içindir.");

            // Temel Bilgiler
            user.ad = dto.Ad ?? user.ad;
            user.soyad = dto.Soyad ?? user.soyad;
            user.email = dto.Email ?? user.email;
            user.telefon = dto.Telefon ?? user.telefon;
            user.dogum_tarihi = dto.DogumTarihi ?? user.dogum_tarihi;
            user.cinsiyet = dto.Cinsiyet ?? user.cinsiyet;
            if (dto.FotografYolu != null && dto.FotografYolu.Length > 0) 
            {
                if (!string.IsNullOrEmpty(user.Fotograf))
                    await _firebaseHelper.DeleteFileAsync(user.Fotograf);

                using var stream = dto.FotografYolu.OpenReadStream();
                string extension = Path.GetExtension(dto.FotografYolu.FileName);
                string fileName = $"antrenor_{user.kullanici_id}_{Guid.NewGuid()}{extension}";

                user.Fotograf = await _firebaseHelper.UploadFileAsync(stream, fileName, "antrenor_fotolar");
            }
    

            var ant = await _context.AntrenorBilgiler
                    .Include(a => a.AntrenorUzmanliklar)
                    .FirstOrDefaultAsync(a => a.antrenor_id == user.kullanici_id);

            if (ant == null)
                return NotFound("Antrenör bilgisi bulunamadı.");

            ant.saatlik_ucret = dto.SaatlikUcret ?? ant.saatlik_ucret;
            ant.deneyim_yili = dto.DeneyimYili ?? ant.deneyim_yili;


            if (dto.SertifikaYolu != null)
            {
                using var stream = dto.SertifikaYolu.OpenReadStream();
                string extension = Path.GetExtension(dto.SertifikaYolu.FileName);
                string fileName = $"sertifika_{user.kullanici_id}_{Guid.NewGuid()}{extension}";

                ant.sertifika_yolu = await _firebaseHelper.UploadFileAsync(stream, fileName, "antrenor_sertifikalar");
            }

            if (dto.Uzmanlik != null && dto.Uzmanlik.Count > 0)
            {
                ant.AntrenorUzmanliklar.Clear();

                foreach (var strId in dto.Uzmanlik)
                {
                    if (int.TryParse(strId, out int id))
                    {
                        ant.AntrenorUzmanliklar.Add(new AntrenorUzmanlik
                        {
                            AntrenorId = user.kullanici_id,
                            UzmanlikId = id
                        });
                    }
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Antrenör profili güncellendi.", fotoUrl = user.Fotograf });
        }
        [HttpPost("ilk-olcum")]
        public async Task<IActionResult> IlkOlcumEkle([FromBody] OlcumCreateDto dto)
        {
            // 🔐 Middleware’in koyduğu kullanıcı
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized("Geçersiz veya eksik token.");

            // Kullanıcının daha önce ölçümü var mı?
            bool olcumVarMi = await _context.Olcumler
                .AnyAsync(o => o.KullaniciId == user.kullanici_id);

            if (olcumVarMi)
                return BadRequest("Bu kullanıcı için ilk ölçüm zaten girilmiş.");

            var olcum = new Olcumler
            {
                KullaniciId = user.kullanici_id,
                Boy = dto.Boy,
                Kilo = dto.Kilo,
                Tarih = DateTime.Now
            };

            _context.Olcumler.Add(olcum);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                success = true,
                message = "İlk kilo ve boy ölçümü başarıyla kaydedildi."
            });
        }
    

        
    }
}
