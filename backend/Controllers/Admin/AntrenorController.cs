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

                AntrenorBilgi = k.antrenorbilgi == null ? null : new AntrenorBilgiDto
                {
                    Fotograf = k.antrenorbilgi.fotograf,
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
                            Dolu = cg.Dolu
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
                Fotograf = k.antrenorbilgi.fotograf,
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

                AntrenorBilgi = k.antrenorbilgi == null ? null : new AntrenorBilgiDto
                {
                    Fotograf = k.antrenorbilgi.fotograf,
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
                            Dolu = g.Dolu
                        })
                        .ToList()
                }
            })
            .FirstOrDefaultAsync();

        if (k == null)
            return NotFound(new { message = "Antrenör bulunamadı." });

        return Ok(k);
    }


    [HttpPost]
    public async Task<IActionResult> CreateAntrenor([FromBody] AntrenorDto dto)
    {
        var kullanici = new Kullanici
        {
            ad = dto.Ad,
            soyad = dto.Soyad,
            email = dto.Email,
            telefon = dto.Telefon,
            AcilDurumTel = null,
            Notlar = null,
            rol = rol_tipi.antrenor,
            cinsiyet = dto.Cinsiyet,
            dogum_tarihi = dto.DogumTarihi?.ToUniversalTime(),
            kayit_tarihi = DateTime.Now,
            token = Guid.NewGuid()
        };

        _context.kullanici.Add(kullanici);
        await _context.SaveChangesAsync();

        if (dto.AntrenorBilgi != null)
        {
            var antrenorBilgi = new AntrenorBilgi
            {
                antrenor_id = kullanici.kullanici_id,
                fotograf = dto.AntrenorBilgi.Fotograf,
                saatlik_ucret = dto.AntrenorBilgi.SaatlikUcret,
                izin_durumu = dto.AntrenorBilgi.İzinDurumu,
                deneyim_yili = dto.AntrenorBilgi.DeneyimYili,
                sertifika_yolu = dto.AntrenorBilgi.SertifikaYolu,
                aylik_uye_kapasitesi = dto.AntrenorBilgi.AylikUyeKapasitesi
            };

            _context.AntrenorBilgiler.Add(antrenorBilgi);
            await _context.SaveChangesAsync();

            // Uzmanlık alanları ekle
            if (dto.AntrenorBilgi.Uzmanliklar != null)
            {
                foreach (var uzmAdi in dto.AntrenorBilgi.Uzmanliklar)
                {
                    var uzmanlik = await _context.Uzmanliklar
                        .FirstOrDefaultAsync(u => u.Adi.ToLower() == uzmAdi.ToLower());

                    if (uzmanlik == null)
                    {
                        uzmanlik = new Uzmanlik { Adi = uzmAdi };
                        _context.Uzmanliklar.Add(uzmanlik);
                        await _context.SaveChangesAsync();
                    }

                    _context.AntrenorUzmanlikler.Add(new AntrenorUzmanlik
                    {
                        AntrenorId = kullanici.kullanici_id,
                        UzmanlikId = uzmanlik.UzmanlikId
                    });
                }

                await _context.SaveChangesAsync();
            }
             if (dto.AntrenorBilgi.CalismaGunleri != null)
                {
                    foreach (var gun in dto.AntrenorBilgi.CalismaGunleri)
                    {
                        _context.AntrenorCalismaGunleri.Add(new AntrenorCalismaGunleri
                        {
                            AntrenorId = kullanici.kullanici_id,
                            Gun = gun.Gun,
                            Dolu = gun.Dolu
                        });
                    }

                    await _context.SaveChangesAsync();
                }
        }

        // Yeni eklenen antrenörü tekrar çek ve dön
        var yeniAntrenor = await _context.kullanici
            .Include(k => k.antrenorbilgi)
                .ThenInclude(ab => ab.AntrenorUzmanliklar)
                    .ThenInclude(au => au.Uzmanlik)
            .Where(k => k.kullanici_id == kullanici.kullanici_id)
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
                AntrenorBilgi = k.antrenorbilgi == null ? null : new AntrenorBilgiDto
                {
                    Fotograf = k.antrenorbilgi.fotograf,
                    SaatlikUcret = k.antrenorbilgi.saatlik_ucret,
                    İzinDurumu = k.antrenorbilgi.izin_durumu,
                    SalonId = k.antrenorbilgi.salon_id,
                    DeneyimYili = k.antrenorbilgi.deneyim_yili,
                    SertifikaYolu = k.antrenorbilgi.sertifika_yolu,
                    AylikUyeKapasitesi = k.antrenorbilgi.aylik_uye_kapasitesi,
                    Uzmanliklar = k.antrenorbilgi.AntrenorUzmanliklar
                        .Select(au => au.Uzmanlik.Adi)
                        .ToList()
                }
            })
            .FirstOrDefaultAsync();

        return Ok(yeniAntrenor);
    }


    // 🔽 Dropdown için sade antrenör listesi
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
        var gunler = _context.AntrenorCalismaGunleri
            .Where(x => x.AntrenorId == id);

        _context.AntrenorCalismaGunleri.RemoveRange(gunler);



        await _context.SaveChangesAsync();
        

        return Ok(new { message = "Antrenor başarıyla silindi." });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateAntrenor(int id, [FromBody] AntrenorDto dto)
    {
        var kullanici = await _context.kullanici
            .Include(k => k.antrenorbilgi)
                .ThenInclude(ab => ab.AntrenorUzmanliklar)
                    .ThenInclude(au => au.Uzmanlik)
            .FirstOrDefaultAsync(k => k.kullanici_id == id && k.rol == rol_tipi.antrenor);

        if (kullanici == null) return NotFound();

        kullanici.ad = dto.Ad ?? kullanici.ad;
        kullanici.soyad = dto.Soyad ?? kullanici.soyad;
        kullanici.email = dto.Email ?? kullanici.email;
        kullanici.telefon = dto.Telefon ?? kullanici.telefon;
        kullanici.cinsiyet = dto.Cinsiyet;
        kullanici.dogum_tarihi = dto.DogumTarihi ?? kullanici.dogum_tarihi;

        if (dto.AntrenorBilgi != null)
        {
            if (kullanici.antrenorbilgi == null)
            {
                kullanici.antrenorbilgi = new AntrenorBilgi
                {
                    antrenor_id = kullanici.kullanici_id,
                    fotograf = dto.AntrenorBilgi.Fotograf,
                    saatlik_ucret = dto.AntrenorBilgi.SaatlikUcret,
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
                kullanici.antrenorbilgi.fotograf = dto.AntrenorBilgi.Fotograf ?? kullanici.antrenorbilgi.fotograf;
                kullanici.antrenorbilgi.saatlik_ucret = dto.AntrenorBilgi.SaatlikUcret ?? kullanici.antrenorbilgi.saatlik_ucret;
                kullanici.antrenorbilgi.izin_durumu = dto.AntrenorBilgi.İzinDurumu;
                kullanici.antrenorbilgi.salon_id = dto.AntrenorBilgi.SalonId;
                kullanici.antrenorbilgi.deneyim_yili = dto.AntrenorBilgi.DeneyimYili;
                kullanici.antrenorbilgi.sertifika_yolu = dto.AntrenorBilgi.SertifikaYolu ?? kullanici.antrenorbilgi.sertifika_yolu;
                kullanici.antrenorbilgi.aylik_uye_kapasitesi = dto.AntrenorBilgi.AylikUyeKapasitesi;

                var mevcutUzmanliklar = kullanici.antrenorbilgi.AntrenorUzmanliklar?.ToList() ?? new List<AntrenorUzmanlik>();
                _context.AntrenorUzmanlikler.RemoveRange(mevcutUzmanliklar);

                if (dto.AntrenorBilgi.Uzmanliklar != null)
                {
                    foreach (var uzmAdi in dto.AntrenorBilgi.Uzmanliklar)
                    {
                        var uzmanlik = await _context.Uzmanliklar
                            .FirstOrDefaultAsync(u => u.Adi.ToLower() == uzmAdi.ToLower());

                        if (uzmanlik == null)
                        {
                            uzmanlik = new Uzmanlik { Adi = uzmAdi };
                            _context.Uzmanliklar.Add(uzmanlik);
                            await _context.SaveChangesAsync();
                        }

                        _context.AntrenorUzmanlikler.Add(new AntrenorUzmanlik
                        {
                            AntrenorId = kullanici.kullanici_id,
                            UzmanlikId = uzmanlik.UzmanlikId
                        });
                    }
                }
            }
        }

        await _context.SaveChangesAsync();
        if (dto.AntrenorBilgi.CalismaGunleri != null)
        {
            var mevcutGunler = await _context.AntrenorCalismaGunleri
                .Where(x => x.AntrenorId == kullanici.kullanici_id)
                .ToListAsync();

            _context.AntrenorCalismaGunleri.RemoveRange(mevcutGunler);

            foreach (var gun in dto.AntrenorBilgi.CalismaGunleri)
            {
                _context.AntrenorCalismaGunleri.Add(new AntrenorCalismaGunleri
                {
                    AntrenorId = kullanici.kullanici_id,
                    Gun = gun.Gun,
                    Dolu = gun.Dolu
                });

            }
            await _context.SaveChangesAsync();
        }


        return Ok(new { message = "Antrenör güncellendi." });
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

    //Liste halinde  isim soyisimleri ve kapasite kalanları getirir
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
    // Antrenorler sayfasınaki listede gözükücekler
    [HttpGet("antrenorler-sayfa-listesi")]
    public async Task<IActionResult> GetAntrenorKisaList()
    {
        var list = await _context.kullanici
            .Where(k => k.rol == rol_tipi.antrenor)
            .Select(k => new AntrenorKisaDto
            {
                Ad = k.ad,
                Soyad = k.soyad,
                Fotograf = k.antrenorbilgi.fotograf,
                AylikUyeKapasitesi = k.antrenorbilgi.aylik_uye_kapasitesi,
                Uzmanliklar = k.antrenorbilgi.AntrenorUzmanliklar
                    .Select(au => au.Uzmanlik.Adi)
                    .ToList()
            })
            .ToListAsync();

        return Ok(list);
    }


}