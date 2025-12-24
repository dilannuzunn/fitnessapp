using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Helpers;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

[ApiController]
[Route("api/admin/[controller]")]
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

    [HttpGet]
    public async Task<ActionResult<List<AntrenorDto>>> GetAllAntrenorler()
    {
        var list = await _context.kullanici
            .Include(k => k.antrenorbilgi)
                .ThenInclude(ab => ab.AntrenorUzmanliklar)
                    .ThenInclude(au => au.Uzmanlik)
            .Include(k => k.antrenorbilgi)
                .ThenInclude(ab => ab.AntrenorCalismaGunleri)
            .Where(k => k.rol == rol_tipi.antrenor)
            .Select(k => new AntrenorDto
            {
                Id = k.kullanici_id,
                Ad = k.ad,
                Soyad = k.soyad,
                Email = k.email,
                Telefon = k.telefon,
                Cinsiyet = k.cinsiyet,
                Rol = k.rol,
                DogumTarihi = k.dogum_tarihi,
                Fotograf = k.Fotograf,

                AntrenorBilgi = k.antrenorbilgi == null ? null : new AntrenorBilgiDto
                {
                    SaatlikUcret = k.antrenorbilgi.saatlik_ucret,
                    İzinDurumu = k.antrenorbilgi.izin_durumu,
                    SalonId = k.antrenorbilgi.salon_id,
                    DeneyimYili = k.antrenorbilgi.deneyim_yili,
                    SertifikaYolu = k.antrenorbilgi.sertifika_yolu,
                    AylikUyeKapasitesi = k.antrenorbilgi.aylik_uye_kapasitesi,

                    Uzmanliklar = k.antrenorbilgi.AntrenorUzmanliklar
                        .Select(au => au.Uzmanlik.Adi)
                        .ToList(),

                    CalismaGunleri = k.antrenorbilgi.AntrenorCalismaGunleri
                        .Select(cg => new AntrenorGunleriDto
                        {
                            Gun = cg.Gun,
                        })
                        .ToList()
                }
            })
            .ToListAsync();

        return Ok(list);
    }
    [HttpGet("izinli")]
   public async Task<IActionResult> GetAntrenorİzinliList()
    {
        var list = await _context.kullanici
            .Where(k => k.rol == rol_tipi.antrenor && k.antrenorbilgi != null && k.antrenorbilgi.izin_durumu == izin_durumu_enum.izinli)
            .Select(k => new AntrenorKisaDto
            {
                AntrenorId = k.kullanici_id,
                Ad = k.ad,
                Soyad = k.soyad,
                Fotograf = k.Fotograf,
                AylikUyeKapasitesi = k.antrenorbilgi.aylik_uye_kapasitesi,
                Uzmanliklar = k.antrenorbilgi.AntrenorUzmanliklar
                    .Select(au => au.Uzmanlik.Adi)
                    .ToList()
            })
            .ToListAsync();

        return Ok(list);
    }

    // GET: ID ile detay
    [HttpGet("{id}")]
    public async Task<ActionResult<AntrenorDto>> GetAntrenorById(int id)
    {
        var k = await _context.kullanici
            .Include(k => k.antrenorbilgi)
                .ThenInclude(ab => ab.AntrenorUzmanliklar)
                    .ThenInclude(au => au.Uzmanlik)
            .Include(k => k.antrenorbilgi)
                .ThenInclude(ab => ab.AntrenorCalismaGunleri)
            .Where(k => k.kullanici_id == id && k.rol == rol_tipi.antrenor)
            .Select(k => new AntrenorDto
            {
                Id = k.kullanici_id,
                Ad = k.ad,
                Soyad = k.soyad,
                Email = k.email,
                Telefon = k.telefon,
                Cinsiyet = k.cinsiyet,
                Rol = k.rol,
                DogumTarihi = k.dogum_tarihi,
                Fotograf = k.Fotograf,

                AntrenorBilgi = k.antrenorbilgi == null ? null : new AntrenorBilgiDto
                {
                    SaatlikUcret = k.antrenorbilgi.saatlik_ucret,
                    İzinDurumu = k.antrenorbilgi.izin_durumu,
                    SalonId = k.antrenorbilgi.salon_id,
                    DeneyimYili = k.antrenorbilgi.deneyim_yili,
                    SertifikaYolu = k.antrenorbilgi.sertifika_yolu,
                    AylikUyeKapasitesi = k.antrenorbilgi.aylik_uye_kapasitesi,

                    Uzmanliklar = k.antrenorbilgi.AntrenorUzmanliklar
                        .Select(x => x.Uzmanlik.Adi)
                        .ToList(),

                    CalismaGunleri = k.antrenorbilgi.AntrenorCalismaGunleri
                        .Select(g => new AntrenorGunleriDto
                        {
                            Gun = g.Gun,
                        })
                        .ToList()
                }
            })
            .FirstOrDefaultAsync();

        if (k == null)
            return NotFound(new { message = "Antrenör bulunamadı." });

        return Ok(k);
    }


    [HttpPost("CreateAntrenor")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> CreateAntrenor([FromForm] AntrenorCreateDto dto)
    {
        // 1️⃣ Kullanıcı oluştur
        var kullanici = new Kullanici
        {
            ad = dto.Ad,
            soyad = dto.Soyad,
            email = dto.Email,
            telefon = dto.Telefon,
            cinsiyet = dto.Cinsiyet,
            dogum_tarihi = dto.DogumTarihi?.ToUniversalTime(),
            kayit_tarihi = DateTime.UtcNow,
            rol = rol_tipi.antrenor,
            token = Guid.NewGuid()
        };

        _context.kullanici.Add(kullanici);
        await _context.SaveChangesAsync(); // ID AL

        // 2️⃣ FOTOĞRAF → FIREBASE
        if (dto.Fotograf != null)
        {
            var uploader = new FirebaseUploader();

            string folder = $"antrenorler/{kullanici.kullanici_id}";
            string fileName = $"profil{Path.GetExtension(dto.Fotograf.FileName)}";

            var fotoUrl = await uploader.UploadFileAsync(
                dto.Fotograf.OpenReadStream(),
                fileName,
                folder
            );

            kullanici.Fotograf = fotoUrl;
            await _context.SaveChangesAsync();
        }

        // 3️⃣ ANTRENÖR BİLGİ
        if (dto.AntrenorBilgi != null)
        {
            var antrenorBilgi = new AntrenorBilgi
            {
                antrenor_id = kullanici.kullanici_id,
                saatlik_ucret = dto.AntrenorBilgi.SaatlikUcret,
                izin_durumu = dto.AntrenorBilgi.İzinDurumu,
                deneyim_yili = dto.AntrenorBilgi.DeneyimYili,
                sertifika_yolu = dto.AntrenorBilgi.SertifikaYolu,
                aylik_uye_kapasitesi = dto.AntrenorBilgi.AylikUyeKapasitesi
            };

            _context.AntrenorBilgiler.Add(antrenorBilgi);
            await _context.SaveChangesAsync();

            if (dto.AntrenorBilgi.CalismaGunleri != null && dto.AntrenorBilgi.CalismaGunleri.Any())
            {
                foreach (var gunAdi in dto.AntrenorBilgi.CalismaGunleri)
                {
                    _context.AntrenorCalismaGunleri.Add(new AntrenorCalismaGunleri
                    {
                        AntrenorId = kullanici.kullanici_id,
                        Gun = gunAdi, 
                        Dolu = false
                    });
                }
            }


            var uzmanliklar = new List<Uzmanlik>();

            foreach (var uzm in dto.AntrenorBilgi.Uzmanliklar)
            {
                var uzmanlik = await _context.Uzmanliklar
                    .FirstOrDefaultAsync(u => u.Adi.ToLower() == uzm.ToLower());

                if (uzmanlik == null)
                {
                    uzmanlik = new Uzmanlik { Adi = uzm };
                    _context.Uzmanliklar.Add(uzmanlik);
                }

                uzmanliklar.Add(uzmanlik);
            }

            await _context.SaveChangesAsync(); // 👈 tüm yeni uzmanlıklar ID aldı

            foreach (var uzmanlik in uzmanliklar)
            {
                _context.AntrenorUzmanlikler.Add(new AntrenorUzmanlik
                {
                    AntrenorId = kullanici.kullanici_id,
                    UzmanlikId = uzmanlik.UzmanlikId
                });
            }

            await _context.SaveChangesAsync();
        }

        // 4️⃣ RESPONSE
        return Ok(new
        {
            kullanici.kullanici_id,
            kullanici.ad,
            kullanici.soyad,
            kullanici.email,
            kullanici.Fotograf
        });
    }


    [AdminAuthorize]
    [HttpGet("liste")]
    public async Task<IActionResult> GetAntrenorDropdown()
    {
        var list = await _context.kullanici
            .Where(x => x.rol == rol_tipi.antrenor)
            .Select(x => new
            {
                Id = x.kullanici_id,
                AdSoyad = x.ad + " " + x.soyad
            })
            .OrderBy(x => x.AdSoyad)
            .ToListAsync();

        return Ok(list);
    }



    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteAntrenor(int id)
    {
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
        var gunler = _context.AntrenorCalismaGunleri
            .Where(x => x.AntrenorId == id);

        _context.AntrenorCalismaGunleri.RemoveRange(gunler);



        await _context.SaveChangesAsync();
        

        return Ok(new { message = "Antrenor başarıyla silindi." });
    }

    [HttpPut("{id}")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UpdateAntrenor(
    int id,
    [FromForm] AntrenorProfilUpdateDto dto)
    {
        var kullanici = await _context.kullanici
            .Include(k => k.antrenorbilgi)
                .ThenInclude(ab => ab.AntrenorUzmanliklar)
                    .ThenInclude(au => au.Uzmanlik)
            .FirstOrDefaultAsync(k => k.kullanici_id == id && k.rol == rol_tipi.antrenor);

        if (kullanici == null)
            return NotFound();

        // 🧍 Kullanıcı bilgileri
        kullanici.ad = dto.Ad ?? kullanici.ad;
        kullanici.soyad = dto.Soyad ?? kullanici.soyad;
        kullanici.email = dto.Email ?? kullanici.email;
        kullanici.telefon = dto.Telefon ?? kullanici.telefon;
        kullanici.cinsiyet = dto.Cinsiyet ?? kullanici.cinsiyet;
        kullanici.dogum_tarihi = dto.DogumTarihi ?? kullanici.dogum_tarihi;

        // 📸 FOTOĞRAF GÜNCELLEME
        if (dto.FotografYolu != null && dto.FotografYolu.Length > 0)
        {
            var uploader = new FirebaseUploader();

            // 1️⃣ Eski foto varsa sil (Sadece URL değişecekse silme mantıklı)
            if (!string.IsNullOrEmpty(kullanici.Fotograf))
            {
                await uploader.DeleteFileAsync(kullanici.Fotograf);
            }

            // 2️⃣ Yeni foto yükle (Dosya ismine zaman damgası eklemek Cache sorunlarını önler)
            string folder = $"antrenorler/{kullanici.kullanici_id}";
            string fileName = $"profil_{DateTime.Now.Ticks}{Path.GetExtension(dto.FotografYolu.FileName)}";

            using (var stream = dto.FotografYolu.OpenReadStream())
            {
                var yeniFotoUrl = await uploader.UploadFileAsync(stream, fileName, folder);
                kullanici.Fotograf = yeniFotoUrl; // URL'yi atadık
            }
        }


        // 🏋️ Antrenör bilgileri
        if (dto.SaatlikUcret != null || dto.DeneyimYili != null || dto.Uzmanlik != null)
        {
            if (kullanici.antrenorbilgi == null)
            {
                kullanici.antrenorbilgi = new AntrenorBilgi
                {
                    antrenor_id = kullanici.kullanici_id
                };
                _context.AntrenorBilgiler.Add(kullanici.antrenorbilgi);
            }

            kullanici.antrenorbilgi.saatlik_ucret =
                dto.SaatlikUcret ?? kullanici.antrenorbilgi.saatlik_ucret;

            kullanici.antrenorbilgi.deneyim_yili =
                dto.DeneyimYili ?? kullanici.antrenorbilgi.deneyim_yili;

            // 🔁 Uzmanlıklar (tam reset)
            if (dto.Uzmanlik != null)
            {
                var eskiUzmanliklar = kullanici.antrenorbilgi.AntrenorUzmanliklar.ToList();
                _context.AntrenorUzmanlikler.RemoveRange(eskiUzmanliklar);

                foreach (var ad in dto.Uzmanlik)
                {
                    var uzmanlik = await _context.Uzmanliklar
                        .FirstOrDefaultAsync(u => u.Adi.ToLower() == ad.ToLower());

                    if (uzmanlik == null)
                    {
                        uzmanlik = new Uzmanlik { Adi = ad };
                        _context.Uzmanliklar.Add(uzmanlik);
                        await _context.SaveChangesAsync(); // ID al
                    }

                    _context.AntrenorUzmanlikler.Add(new AntrenorUzmanlik
                    {
                        AntrenorId = kullanici.kullanici_id,
                        UzmanlikId = uzmanlik.UzmanlikId
                    });
                }
            }
            if (dto.CalismaGunleri != null)
        {
            // 1. Eskileri Sil
            var eskiGunler = kullanici.antrenorbilgi.AntrenorCalismaGunleri.ToList();
            _context.AntrenorCalismaGunleri.RemoveRange(eskiGunler);

            // 2. Yenileri Ekle
            foreach (var gunAdi in dto.CalismaGunleri)
            {
                _context.AntrenorCalismaGunleri.Add(new AntrenorCalismaGunleri
                {
                    AntrenorId = kullanici.kullanici_id,
                    Gun = gunAdi,
                    Dolu = false
                });
            }
        }
        }

        // 💾 TEK KAYIT
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Antrenör başarıyla güncellendi",
            kullanici.kullanici_id,
            kullanici.Fotograf
        });
    }


    

    [HttpGet("antrenorlerlistesi")]
    public IActionResult GetAntrenorList()
    {
        var ay = DateTime.Now.Month;
        var yil = DateTime.Now.Year;

        var list = _context.kullanici
            .Where(x => x.rol == rol_tipi.antrenor)
            .Select(x => new
            {
                x.kullanici_id,
                AdSoyad = x.ad + " " + x.soyad,
                KalanKapasite = x.antrenorbilgi.aylik_uye_kapasitesi
                    - _context.randevular
                        .Where(r => r.AntrenorId == x.kullanici_id
                                    && r.Tur == randevu_tur_enum.ozel
                                    && (r.Durum == randevu_durum_enum.onaylandi || r.Durum == randevu_durum_enum.beklemede)
                                    && r.BaslangicZamani.Month == ay
                                    && r.BaslangicZamani.Year == yil)
                        .Count()
            })
            .ToList();

        return Ok(list);
    }
    [HttpGet("antrenorler-sayfa-listesi")]
    public async Task<IActionResult> GetAntrenorKisaList()
    {
        var list = await _context.kullanici
            .Where(k => k.rol == rol_tipi.antrenor)
            .Select(k => new AntrenorKisaDto
            {
                Ad = k.ad,
                Soyad = k.soyad,
                AylikUyeKapasitesi = k.antrenorbilgi.aylik_uye_kapasitesi,
                Uzmanliklar = k.antrenorbilgi.AntrenorUzmanliklar
                    .Select(au => au.Uzmanlik.Adi)
                    .ToList()
            })
            .ToListAsync();

        return Ok(list);
    }


}