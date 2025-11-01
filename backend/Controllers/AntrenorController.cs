using fitneessapp.Models;
using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Helpers;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

[ApiController]
[Route("api/[controller]")]
public class AntrenorController : ControllerBase
{
    private readonly FitnessDbContext _context;
    private readonly AuthHelper _authHelper;
    private readonly FirebaseUploader _firebaseUploader;
    public AntrenorController(FitnessDbContext context, AuthHelper authHelper)
    {
        _context = context;
        _authHelper = authHelper;
        _firebaseUploader = new FirebaseUploader();
    }

    // GET: Tüm antrenörler
    [HttpGet]
    public async Task<ActionResult<List<AntrenorDto>>> GetAllAntrenorler()
    {
        var query = _context.kullanici
            .Include(k => k.antrenorbilgi)
            .Where(k => k.rol == rol_tipi.antrenor);

        var antrenorler = await query
            .Select(k => new AntrenorDto
            {
                Id = k.kullanici_id,
                Ad = k.ad,
                Soyad = k.soyad,
                Email = k.email,
                Telefon = k.telefon,
                Rol = k.rol,
                Cinsiyet = k.cinsiyet,
                DogumTarihi = k.dogum_tarihi,
                AntrenorBilgi = k.antrenorbilgi == null ? null : new AntrenorBilgiDto
                {
                    Uzmanlik = k.antrenorbilgi.uzmanlik,
                    SaatlikUcret = k.antrenorbilgi.saatlik_ucret,
                    Fotograf = k.antrenorbilgi.fotograf,
                    İzinDurumu = k.antrenorbilgi.izin_durumu,
                    SalonId = k.antrenorbilgi.salon_id,
                    DeneyimYili = k.antrenorbilgi.deneyim_yili,
                    SertifikaYolu = k.antrenorbilgi.sertifika_yolu,
                    AylikUyeKapasitesi = k.antrenorbilgi.aylik_uye_kapasitesi
                }
            }).ToListAsync();

        return Ok(antrenorler);
    }

    [HttpGet("izinli")]
    public async Task<ActionResult<List<AntrenorDto>>> GetIzinliAntrenorler()
    {
        var query = _context.kullanici
            .Include(k => k.antrenorbilgi)
            .Where(k => k.rol == rol_tipi.antrenor && k.antrenorbilgi.izin_durumu == izin_durumu_enum.izinli);

        var antrenorler = await query
            .Select(k => new AntrenorDto
            {
                Id = k.kullanici_id,
                Ad = k.ad,
                Soyad = k.soyad,
                Email = k.email,
                Telefon = k.telefon,
                Rol = k.rol,
                Cinsiyet = k.cinsiyet,
                DogumTarihi = k.dogum_tarihi,
                AntrenorBilgi = k.antrenorbilgi == null ? null : new AntrenorBilgiDto
                {
                    Uzmanlik = k.antrenorbilgi.uzmanlik,
                    SaatlikUcret = k.antrenorbilgi.saatlik_ucret,
                    Fotograf = k.antrenorbilgi.fotograf,
                    İzinDurumu = k.antrenorbilgi.izin_durumu,
                    SalonId = k.antrenorbilgi.salon_id,
                    DeneyimYili = k.antrenorbilgi.deneyim_yili,
                    SertifikaYolu = k.antrenorbilgi.sertifika_yolu,
                    AylikUyeKapasitesi = k.antrenorbilgi.aylik_uye_kapasitesi
                }
            }).ToListAsync();

        return Ok(antrenorler);
    }

    // GET: ID ile detay
    [HttpGet("{id}")]
    public async Task<ActionResult<AntrenorDto>> GetAntrenorById(int id)
    {
        var k = await _context.kullanici
            .Include(k => k.antrenorbilgi)
            .Where(k => k.kullanici_id == id && k.rol == rol_tipi.antrenor)
            .Select(k => new AntrenorDto
            {
                Id = k.kullanici_id,
                Ad = k.ad,
                Soyad = k.soyad,
                Email = k.email,
                Telefon = k.telefon,
                Rol = k.rol,
                DogumTarihi = k.dogum_tarihi,
                AntrenorBilgi = k.antrenorbilgi == null ? null : new AntrenorBilgiDto
                {
                    Uzmanlik = k.antrenorbilgi.uzmanlik,
                    SaatlikUcret = k.antrenorbilgi.saatlik_ucret,
                    Fotograf = k.antrenorbilgi.fotograf,
                    İzinDurumu = k.antrenorbilgi.izin_durumu,
                    SalonId = k.antrenorbilgi.salon_id,
                    DeneyimYili = k.antrenorbilgi.deneyim_yili,
                    SertifikaYolu = k.antrenorbilgi.sertifika_yolu,
                    AylikUyeKapasitesi = k.antrenorbilgi.aylik_uye_kapasitesi
                }
            })
            .FirstOrDefaultAsync();

        if (k == null) return NotFound();
        return Ok(k);
    }

    // POST: Yeni antrenör
    [HttpPost]
    public async Task<ActionResult> CreateKullanici(
    [FromBody] AntrenorDto dto,
    [FromHeader(Name = "Authorization")] string token)
    {
        // Token GUID formatında mı kontrol et
        if (!Guid.TryParse(token, out Guid tokenGuid))
            return BadRequest("Token formatı geçersiz.");

        // Admin kontrolü
        if (!await _authHelper.IsAdminAsync(tokenGuid))
            return Unauthorized("Bu işlemi yapmaya yetkiniz yok.");

        // Kullanıcı oluştur
        var kullanici = new Kullanici
        {
            ad = dto.Ad,
            soyad = dto.Soyad,
            email = dto.Email,
            telefon = dto.Telefon,
            rol = rol_tipi.antrenor,
            cinsiyet = dto.Cinsiyet,
            dogum_tarihi = dto.DogumTarihi?.ToUniversalTime(),
            kayit_tarihi = DateTime.UtcNow,
            token = Guid.NewGuid()
        };

        _context.kullanici.Add(kullanici);
        await _context.SaveChangesAsync();

        // Antrenör bilgisi varsa ekle
        if (dto.AntrenorBilgi != null)
        {
            var antrenorBilgi = new AntrenorBilgi
            {
                antrenor_id = kullanici.kullanici_id, // FK bağlantısı
                uzmanlik = dto.AntrenorBilgi.Uzmanlik,
                saatlik_ucret = dto.AntrenorBilgi.SaatlikUcret,
                fotograf = dto.AntrenorBilgi.Fotograf,
                izin_durumu = dto.AntrenorBilgi.İzinDurumu,
                salon_id = dto.AntrenorBilgi.SalonId,
                deneyim_yili = dto.AntrenorBilgi.DeneyimYili,
                sertifika_yolu = dto.AntrenorBilgi.SertifikaYolu,
                aylik_uye_kapasitesi = dto.AntrenorBilgi.AylikUyeKapasitesi
            };

            _context.AntrenorBilgiler.Add(antrenorBilgi);
            await _context.SaveChangesAsync();
        }

        return Ok(new
        {
            success = true,
            message = "Antrenör başarıyla oluşturuldu.",
            kullanici.kullanici_id,
            kullanici.myqr
        });
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteAntrenor(int id)
    {
        // Önce kullanıcıyı getir, rolü Antrenor olmalı
        var kullanici = await _context.kullanici
            .Include(k => k.antrenorbilgi)
            .FirstOrDefaultAsync(k => k.kullanici_id == id && k.rol == rol_tipi.antrenor);

        if (kullanici == null)
            return NotFound(new { message = "Antrenor bulunamadı." });

        // Eğer antrenor bilgisi varsa sil
        if (kullanici.antrenorbilgi != null)
        {
            _context.AntrenorBilgiler.Remove(kullanici.antrenorbilgi);
        }

        // Kullanıcıyı sil
        _context.kullanici.Remove(kullanici);

        await _context.SaveChangesAsync();

        return Ok(new { message = "Antrenor başarıyla silindi." });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateAntrenor(int id, AntrenorDto dto)
    {
        var kullanici = await _context.kullanici
            .Include(k => k.antrenorbilgi)
            .FirstOrDefaultAsync(k => k.kullanici_id == id && k.rol == rol_tipi.antrenor);

        if (kullanici == null)
            return NotFound(new { message = "Antrenör bulunamadı." });


        kullanici.ad = dto.Ad ?? kullanici.ad;
        kullanici.soyad = dto.Soyad ?? kullanici.soyad;
        kullanici.email = dto.Email ?? kullanici.email;
        kullanici.telefon = dto.Telefon ?? kullanici.telefon;
        kullanici.dogum_tarihi = dto.DogumTarihi ?? kullanici.dogum_tarihi;
        kullanici.cinsiyet = dto.Cinsiyet;

        // Eğer antrenör bilgisi varsa güncelle
        if (dto.AntrenorBilgi != null)
        {
            if (kullanici.antrenorbilgi == null)
            {
                // Eğer yoksa yeni oluştur
                kullanici.antrenorbilgi = new AntrenorBilgi
                {
                    antrenor_id = kullanici.kullanici_id,
                    uzmanlik = dto.AntrenorBilgi.Uzmanlik,
                    saatlik_ucret = dto.AntrenorBilgi.SaatlikUcret,
                    fotograf = dto.AntrenorBilgi.Fotograf,
                    izin_durumu = dto.AntrenorBilgi.İzinDurumu,
                    salon_id = dto.AntrenorBilgi.SalonId,
                    deneyim_yili = dto.AntrenorBilgi.DeneyimYili,
                    sertifika_yolu = dto.AntrenorBilgi.SertifikaYolu,
                    aylik_uye_kapasitesi = dto.AntrenorBilgi.AylikUyeKapasitesi
                };
                _context.AntrenorBilgiler.Add(kullanici.antrenorbilgi);
            }
            else
            {

                kullanici.antrenorbilgi.uzmanlik = dto.AntrenorBilgi.Uzmanlik ?? kullanici.antrenorbilgi.uzmanlik;
                kullanici.antrenorbilgi.saatlik_ucret = dto.AntrenorBilgi.SaatlikUcret ?? kullanici.antrenorbilgi.saatlik_ucret;
                kullanici.antrenorbilgi.fotograf = dto.AntrenorBilgi.Fotograf ?? kullanici.antrenorbilgi.fotograf;
                kullanici.antrenorbilgi.izin_durumu = dto.AntrenorBilgi.İzinDurumu;
                kullanici.antrenorbilgi.salon_id = dto.AntrenorBilgi.SalonId;
                kullanici.antrenorbilgi.deneyim_yili = dto.AntrenorBilgi.DeneyimYili;
                kullanici.antrenorbilgi.sertifika_yolu = dto.AntrenorBilgi.SertifikaYolu ?? kullanici.antrenorbilgi.sertifika_yolu;
                kullanici.antrenorbilgi.aylik_uye_kapasitesi = dto.AntrenorBilgi.AylikUyeKapasitesi;
            }
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = "Antrenör bilgileri başarıyla güncellendi." });
    }
    [HttpPost("CalismaGunleriEkle")]
    public async Task<IActionResult> CalismaGunleriEkle([FromBody] AntrenorGunleriDto model)
    {
        if (model == null || model.Gunler == null || !model.Gunler.Any())
            return BadRequest("Geçersiz veri");

        foreach (var gun in model.Gunler)
        {
            var kayit = new AntrenorCalismaGunleri
            {
                AntrenorId = model.AntrenorId,
                Gun = gun,
                Dolu = false
            };

            _context.AntrenorCalismaGunleri.Add(kayit);
        }

        await _context.SaveChangesAsync();

        return Ok("Çalışma günleri başarıyla eklendi.");
    }

    [HttpPut("CalismaGunleriGuncelle")]
    public async Task<IActionResult> CalismaGunleriGuncelle([FromBody] AntrenorGunleriDto model)
    {
        if (model == null || model.Gunler == null)
            return BadRequest("Geçersiz veri.");

        var mevcutKayitlar = _context.AntrenorCalismaGunleri
            .Where(x => x.AntrenorId == model.AntrenorId)
            .ToList();

        var silinecekler = mevcutKayitlar
            .Where(x => !model.Gunler.Contains(x.Gun))
            .ToList();

        if (silinecekler.Any())
            _context.AntrenorCalismaGunleri.RemoveRange(silinecekler);

        var eklenecekler = model.Gunler
            .Where(g => !mevcutKayitlar.Any(m => m.Gun == g))
            .Select(g => new AntrenorCalismaGunleri
            {
                AntrenorId = model.AntrenorId,
                Gun = g,
                Dolu = false
            })
            .ToList();

        if (eklenecekler.Any())
            _context.AntrenorCalismaGunleri.AddRange(eklenecekler);

        await _context.SaveChangesAsync();

        return Ok("Çalışma günleri başarıyla güncellendi.");
    }
    [HttpGet("CalismaGunleri")]
    public async Task<IActionResult> GetTumu()
    {
        var gunler = await _context.AntrenorCalismaGunleri
            .OrderBy(x => x.AntrenorId)
            .ToListAsync();

        return Ok(gunler);
    }

    [HttpPost("FotoYukle")]
    public async Task<IActionResult> FotoYukle(int antrenorId, IFormFile foto)
    {
        if (foto == null || foto.Length == 0)
            return BadRequest("Fotoğraf yüklenmedi.");

        var antrenor = await _context.AntrenorBilgiler.FirstOrDefaultAsync(a => a.antrenor_id == antrenorId);
        if (antrenor == null)
            return NotFound("Antrenör bulunamadı.");

        try
        {
            var uploader = new FirebaseUploader();

            string fileName = $"{Guid.NewGuid()}{Path.GetExtension(foto.FileName)}";
            using var stream = foto.OpenReadStream();

            // 📁 antrenor_fotolar klasörünü otomatik oluşturur (Firebase otomatik yapar)
            string downloadUrl = await uploader.UploadFileAsync(stream, fileName, "antrenor_fotolar");

            // 📸 URL'yi vt'ye kaydet
            antrenor.fotograf = downloadUrl;
            _context.AntrenorBilgiler.Update(antrenor);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Fotoğraf başarıyla yüklendi", url = downloadUrl });
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Bir hata oluştu: {ex.Message}");
        }

    }
}