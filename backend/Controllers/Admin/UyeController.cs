using backend.Models;
using FitnessApp.Dto;
using FitnessApp.Data;
using static FitnessApp.Enums.Enums;
using FitnessApp.Helpers;

namespace FitnessApp.Controllers
{
    [Route("api/admin/[controller]")]
    [ApiController]
    public class UyeController : ControllerBase
    {
        private readonly FitnessDbContext _context;
        private readonly FirebaseUploader _firebaseUploader;

        public UyeController(FitnessDbContext context, FirebaseUploader firebaseUploader)
        {
            _context = context;
            _firebaseUploader = firebaseUploader;
        }

        [AdminAuthorize]
        [HttpGet("liste-aktif")]
        public async Task<IActionResult> GetUyelerAktif()
        {
            var uyelerRaw = await _context.kullanici
                .Where(k => k.rol == rol_tipi.uye)
                .Select(k => new
                {
                    k.kullanici_id,
                    k.ad,
                    k.soyad,
                    k.telefon,
                    k.Fotograf,
                    k.cinsiyet,
                    AktifAbonelik = k.Abonelikler
                        .Where(a => a.durum == abonelik_durum_enum.aktif) // ✅ sadece aktif abonelik
                        .OrderByDescending(a => a.BaslangicTarihi)
                        .Select(a => new
                        {
                            a.Paket.paket_adi,
                            a.BitisTarihi
                        })
                        .FirstOrDefault()
                })
                .Where(u => u.AktifAbonelik != null) // aboneliği olmayanlar listeden çıkacak
                .ToListAsync();

            var uyelerDto = uyelerRaw.Select(u => new UyeListeDto
            {
                Id = u.kullanici_id,
                Ad = u.ad,
                Soyad = u.soyad,
                Telefon = u.telefon,
                Fotograf = u.Fotograf,
                Cinsiyet = u.cinsiyet,
                PaketAdi = u.AktifAbonelik?.paket_adi ?? "Paket Yok",
                KalanGun = u.AktifAbonelik != null
                    ? Math.Max(0, (int)(u.AktifAbonelik.BitisTarihi - DateTime.Now).TotalDays)
                    : 0
            }).ToList();

            return Ok(uyelerDto);
        }

          [AdminAuthorize]
        [HttpGet("liste-pasif")]
        public async Task<IActionResult> GetUyelerPasif()
        {
            var uyelerRaw = await _context.kullanici
                .Where(k => k.rol == rol_tipi.uye)
                .Select(k => new
                {
                    k.kullanici_id,
                    k.ad,
                    k.soyad,
                    k.telefon,
                    k.Fotograf,
                    k.cinsiyet,
                    AktifAbonelik = k.Abonelikler
                        .Where(a => a.durum == abonelik_durum_enum.pasif) // ✅ sadece aktif abonelik
                        .OrderByDescending(a => a.BaslangicTarihi)
                        .Select(a => new
                        {
                            a.Paket.paket_adi,
                            a.BitisTarihi
                        })
                        .FirstOrDefault()
                })
                .Where(u => u.AktifAbonelik != null) // aboneliği olmayanlar listeden çıkacak
                .ToListAsync();

            var uyelerDto = uyelerRaw.Select(u => new UyeListeDto
            {
                Id = u.kullanici_id,
                Ad = u.ad,
                Soyad = u.soyad,
                Telefon = u.telefon,
                Fotograf = u.Fotograf,
                Cinsiyet = u.cinsiyet,
                PaketAdi = u.AktifAbonelik?.paket_adi ?? "Paket Yok",
                KalanGun = u.AktifAbonelik != null
                    ? Math.Max(0, (int)(u.AktifAbonelik.BitisTarihi - DateTime.Now).TotalDays)
                    : 0
            }).ToList();

            return Ok(uyelerDto);
        }


        [AdminAuthorize]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetUyeById(int id)
        {
            var uye = await _context.kullanici
                .Where(k => k.kullanici_id == id && k.rol == rol_tipi.uye)
                .Select(k => new UyeDetayDto
                {
                    Id = k.kullanici_id,
                    Ad = k.ad,
                    Soyad = k.soyad,
                    Email = k.email,
                    Telefon = k.telefon,
                    Rol = rol_tipi.uye,
                    Fotograf = k.Fotograf,
                    PaketAdi = k.Abonelikler
                        .Where(a => a.durum == abonelik_durum_enum.aktif)
                        .Select(a => a.Paket.paket_adi)
                        .FirstOrDefault(),
                    KalanGun = k.Abonelikler
                    .Where(a => a.durum == abonelik_durum_enum.aktif)
                    .Select(a => (int?)Math.Max(0, (int)(a.BitisTarihi - DateTime.Now).TotalDays))
                    .FirstOrDefault() ?? 0,
                    DogumTarihi = k.dogum_tarihi,
                    Cinsiyet = k.cinsiyet,
                    AcilDurumTel = k.AcilDurumTel,
                    Notlar = k.Notlar,
                })
                .FirstOrDefaultAsync();

            if (uye == null)
                return NotFound("Üye bulunamadı.");

            return Ok(uye);
        }

        [AdminAuthorize]
        [HttpPost("ekle")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> AddUye([FromForm] YeniUyeEkleDto yeniUye)
        {
            if (yeniUye == null) return BadRequest("Geçersiz veri.");

            var secilenPaket = await _context.Paketler.FirstOrDefaultAsync(p => p.paket_id == yeniUye.PaketId);
            if (secilenPaket == null) return BadRequest("Seçilen paket bulunamadı.");

            var uye = new Kullanici
            {
                ad = yeniUye.Ad,
                soyad = yeniUye.Soyad,
                email = yeniUye.Email,
                telefon = yeniUye.Telefon,
                dogum_tarihi = yeniUye.DogumTarihi?.ToUniversalTime(),
                cinsiyet = yeniUye.Cinsiyet,
                rol = rol_tipi.uye,
                kayit_tarihi = DateTime.Now,
                AcilDurumTel = yeniUye.AcilDurumTel,
                Notlar = yeniUye.Notlar,
                token = Guid.NewGuid(),
                gelme_sayisi = 0 // ✅ Yeni üye temiz başlasın (varsayılan değer)
            };

            // 📸 FOTOĞRAF YÜKLEME
            if (yeniUye.Fotograf != null && yeniUye.Fotograf.Length > 0)
            {
                string folder = "profiller/uyeler"; // Standardize: profiller/uyeler
                string fileName = $"{Guid.NewGuid()}{Path.GetExtension(yeniUye.Fotograf.FileName)}";

                using (var stream = yeniUye.Fotograf.OpenReadStream())
                {
                    uye.Fotograf = await _firebaseUploader.UploadFileAsync(stream, fileName, folder);
                }
            }

            _context.kullanici.Add(uye);
            await _context.SaveChangesAsync();

            // Abonelik işlemleri...
            var abonelik = new Abonelik
            {
                KullaniciId = uye.kullanici_id,
                PaketId = secilenPaket.paket_id,
                BaslangicTarihi = DateTime.Now,
                BitisTarihi = DateTime.Now.AddDays(secilenPaket.sure_gun),
                durum = abonelik_durum_enum.aktif
            };
            _context.Abonelikler.Add(abonelik);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Üye başarıyla eklendi", fotoUrl = uye.Fotograf });
        }


        [AdminAuthorize]
        [HttpPut("duzenle/{id}")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UpdateUye(int id, [FromForm] UyeUpdateDto guncelUye)
        {
            var uye = await _context.kullanici.FirstOrDefaultAsync(k => k.kullanici_id == id && k.rol == rol_tipi.uye);
            if (uye == null) return NotFound("Üye bulunamadı.");

            uye.ad = guncelUye.Ad;
            uye.soyad = guncelUye.Soyad;
            uye.email = guncelUye.Email;
            uye.telefon = guncelUye.Telefon;
            uye.dogum_tarihi = guncelUye.DogumTarihi;
            uye.cinsiyet = guncelUye.Cinsiyet;
            uye.AcilDurumTel = guncelUye.AcilDurumTel;
            uye.Notlar = guncelUye.Notlar;

            // 📸 FOTOĞRAF GÜNCELLEME (Firebase billing disabled - try-catch ile handle et)
            if (guncelUye.Fotograf != null && guncelUye.Fotograf.Length > 0)
            {
                try
                {
                    // Eski fotoğrafı sil
                    if (!string.IsNullOrEmpty(uye.Fotograf))
                    {
                        try
                        {
                            await _firebaseUploader.DeleteFileAsync(uye.Fotograf);
                        }
                        catch
                        {
                            // Eski fotoğraf silme hatası - devam et
                        }
                    }

                    string folder = "profiller/uyeler"; // Standardize: profiller/uyeler
                    string fileName = $"{Guid.NewGuid()}{Path.GetExtension(guncelUye.Fotograf.FileName)}";

                    using (var stream = guncelUye.Fotograf.OpenReadStream())
                    {
                        uye.Fotograf = await _firebaseUploader.UploadFileAsync(stream, fileName, folder);
                    }
                }
                catch (Exception ex)
                {
                    // Firebase billing disabled veya başka hata - üye bilgilerini yine güncellesin
                    System.Diagnostics.Debug.WriteLine($"Fotoğraf upload hatası (devam ediliyor): {ex.Message}");
                    // uye.Fotograf'ı eski değerde bırak veya null'a al
                }
            }

            await _context.SaveChangesAsync();
            return Ok("Üye bilgileri güncellendi.");
        }


        [AdminAuthorize]
        [HttpDelete("sil/{id}")]
        public async Task<IActionResult> DeleteUye(int id)
        {
            var uye = await _context.kullanici.FirstOrDefaultAsync(k => k.kullanici_id == id && k.rol == rol_tipi.uye);
            if (uye == null) return NotFound("Üye bulunamadı.");

            // 📸 FOTOĞRAFI FIREBASE'DEN SİL
            if (!string.IsNullOrEmpty(uye.Fotograf))
            {
                try
                {
                    await _firebaseUploader.DeleteFileAsync(uye.Fotograf);
                }
                catch { /* Silme hatası genel akışı bozmasın diye loglanabilir */ }
            }

            _context.kullanici.Remove(uye);
            await _context.SaveChangesAsync();

            return Ok("Üye ve fotoğrafı başarıyla silindi.");
        }

        [HttpGet("kupona-yakin")]
        public async Task<IActionResult> GetUyelerKuponaYakin()
        {
            var kuponLimit = await _context.KuponLimit
                .OrderByDescending(k => k.LimitId)
                .FirstOrDefaultAsync();

            if (kuponLimit == null)
                return NotFound("Kupon limiti tanımlı değil.");

            int maxGun = kuponLimit.LimitGün;
            int yakin = (int)(maxGun * 0.80);

            var uyelerVeGunler = await _context.kullanici
                .Where(k => k.rol == rol_tipi.uye)
                .Where(k => k.gelme_sayisi >= yakin && k.gelme_sayisi < maxGun)
                .Select(k => new
                {
                    UyeId = k.kullanici_id,
                    AdSoyad = k.ad + " " + k.soyad,
                    GelmeGunSayisi = k.gelme_sayisi,
                })
                .OrderByDescending(x => x.GelmeGunSayisi)
                .ToListAsync();

            return Ok(uyelerVeGunler);
        }


        [HttpGet("sayisi")]
        public async Task<IActionResult> GetUyeSayisi()
        {
            var uyeSayisi = await _context.kullanici
                .Where(k => k.rol == rol_tipi.uye)
                .CountAsync();

            var antrenorSayisi = await _context.kullanici
                .Where(k => k.rol == rol_tipi.antrenor)
                .CountAsync();

            var simdi = DateTime.Now;
            var aktifDersSayisi = await _context.randevular
                .Where(r => r.Durum == randevu_durum_enum.onaylandi &&
                           r.BaslangicZamani >= DateTime.Now)
                .CountAsync();

            return Ok(new
            {
                toplamUyeSayisi = uyeSayisi,
                toplamAntrenorSayisi = antrenorSayisi,
                aktifDersSayisi = aktifDersSayisi
            });
        }


        [HttpGet("paket-dagilimi")]
        public async Task<IActionResult> GetPaketDagilimi()
        {
            var simdi = DateTime.Now;

            // Aktif abonelikleri paketlere göre grupla
            var paketDagilimi = await _context.Abonelikler
                .Where(a => a.BitisTarihi >= simdi && a.durum == abonelik_durum_enum.aktif)
                .GroupBy(a => new { a.PaketId, a.Paket!.paket_adi })
                .Select(g => new
                {
                    PaketId = g.Key.PaketId,
                    PaketAdi = g.Key.paket_adi,
                    KullaniciSayisi = g.Count()
                })
                .ToListAsync();

            var toplamAbonelik = paketDagilimi.Sum(p => p.KullaniciSayisi);

            var sonuc = paketDagilimi.Select(p => new
            {
                p.PaketId,
                p.PaketAdi,
                p.KullaniciSayisi,
                Yuzde = toplamAbonelik > 0
                    ? Math.Round((decimal)p.KullaniciSayisi / toplamAbonelik * 100, 2)
                    : 0
            }).ToList();

            return Ok(new
            {
                toplamAktifAbonelik = toplamAbonelik,
                paketler = sonuc
            });
        }

        //Dersler için seçilirken kullanılacak
        [HttpGet("kullanici-listesi-Ders")]
        public IActionResult GetKullaniciListDers()
        {
            var list = _context.kullanici
                .Where(x => x.rol == rol_tipi.uye)
                .Select(x => new
                {
                    x.kullanici_id,
                    AdSoyad = x.ad + " " + x.soyad,
                    Telefon = x.telefon
                })
                .ToList();

            return Ok(list);
        }

        // ABONELIK EKLEME
        [HttpPost("abonelik-ekle")]
        public async Task<IActionResult> AddAbonelik([FromBody] AbonelikDto abonelik)
        {
            try
            {
                if (abonelik == null)
                {
                    return BadRequest("Geçersiz abonelik verisi.");
                }

                var uye = await _context.kullanici.FindAsync(abonelik.KullaniciId);
                if (uye == null)
                    return NotFound("Üye bulunamadı.");

                var paket = await _context.Paketler.FindAsync(abonelik.PaketId);
                if (paket == null)
                    return BadRequest("Paket bulunamadı.");

                // ✅ ÖNEMLİ: Mevcut AKTİF aboneliği PASIF YAP
                // Böylece database trigger'ı (UPDATE) çalışır ve temizlik yapar
                var aktifAbonelik = await _context.Abonelikler
                    .Where(a => a.KullaniciId == abonelik.KullaniciId && a.durum == abonelik_durum_enum.aktif)
                    .FirstOrDefaultAsync();

                if (aktifAbonelik != null)
                {
                    // Mevcut aktif aboneliği pasif yap
                    // Bu UPDATE trigger'ını tetikleyecek (fn_trg_abonelik_degisim_temizligi)
                    // Trigger şu işlemleri yapacak:
                    // - Gelecek randevuları iptal et
                    // - Ders katılımlarını sil
                    // - Gelme sayısını sıfırla
                    aktifAbonelik.durum = abonelik_durum_enum.pasif;
                    await _context.SaveChangesAsync(); // Trigger çalışsın
                }

                // ✅ TELAFİ DERSLERİNİ SİL (Yeni paket başlıyorsa hak sıfırlanır)
                var telafiDersler = await _context.TelafiDersler
                    .Where(td => td.UyeId == abonelik.KullaniciId)
                    .ToListAsync();

                foreach (var telafiDers in telafiDersler)
                {
                    _context.TelafiDersler.Remove(telafiDers);
                }

                // Yeni aktif abonelik oluştur
                var yeniAbonelik = new Abonelik
                {
                    KullaniciId = abonelik.KullaniciId,
                    PaketId = abonelik.PaketId,
                    BaslangicTarihi = abonelik.BaslangicTarihi.ToUniversalTime(),
                    BitisTarihi = abonelik.BitisTarihi.ToUniversalTime(),
                    durum = abonelik_durum_enum.aktif
                };

                _context.Abonelikler.Add(yeniAbonelik);
                await _context.SaveChangesAsync();

                return Ok("Abonelik başarıyla oluşturuldu.");
            }
            catch (Exception ex)
            {
                var errorMessage = ex.InnerException?.Message ?? ex.Message;
                System.Diagnostics.Debug.WriteLine($"DEBUG - Detaylı Hata: {errorMessage}");
                return BadRequest($"Abonelik eklenirken hata oluştu: {errorMessage}");
            }
        }

        // PAsİF ÜYEYİ AKTİF ETME (PAKETLİ)
        [AdminAuthorize]
        [HttpPost("pasif-uye-aktifle")]
        public async Task<IActionResult> ActivatePassiveMember([FromBody] PasifUyeAktifleDto dto)
        {
            try
            {
                if (dto == null || dto.KullaniciId == 0 || dto.PaketId == 0)
                {
                    return BadRequest("Üye ID ve paket ID gereklidir.");
                }

                var uye = await _context.kullanici.FindAsync(dto.KullaniciId);
                if (uye == null)
                    return NotFound("Üye bulunamadı.");

                var paket = await _context.Paketler.FindAsync(dto.PaketId);
                if (paket == null)
                    return BadRequest("Paket bulunamadı.");

                // ✅ ÖNEMLİ: Mevcut AKTİF aboneliği PASIF YAP FIRST
                // Böylece database trigger'ı (UPDATE) çalışır ve temizlik yapar
                var aktifAbonelik = await _context.Abonelikler
                    .Where(a => a.KullaniciId == dto.KullaniciId && a.durum == abonelik_durum_enum.aktif)
                    .FirstOrDefaultAsync();

                if (aktifAbonelik != null)
                {
                    aktifAbonelik.durum = abonelik_durum_enum.pasif;
                    await _context.SaveChangesAsync(); // Trigger çalışsın ve temizlik yapsın
                }

                // ✅ TELAFİ DERSLERİNİ SİL (Pasife düşünce hak sıfırlanır)
                var telafiDersler = await _context.TelafiDersler
                    .Where(td => td.UyeId == dto.KullaniciId)
                    .ToListAsync();

                foreach (var telafiDers in telafiDersler)
                {
                    _context.TelafiDersler.Remove(telafiDers);
                }

                // Mevcut pasif abonelikleri sil (varsa)
                var pasifAbonelikler = await _context.Abonelikler
                    .Where(a => a.KullaniciId == dto.KullaniciId && a.durum == abonelik_durum_enum.pasif)
                    .ToListAsync();

                foreach (var pasifAbone in pasifAbonelikler)
                {
                    _context.Abonelikler.Remove(pasifAbone);
                }
                
                // Pasif abonelikleri silme işlemini kaydet
                await _context.SaveChangesAsync();

                // Yeni aktif abonelik oluştur
                var yeniAbonelik = new Abonelik
                {
                    KullaniciId = dto.KullaniciId,
                    PaketId = dto.PaketId,
                    BaslangicTarihi = DateTime.Now,
                    BitisTarihi = DateTime.Now.AddDays(paket.sure_gun),
                    durum = abonelik_durum_enum.aktif
                };

                _context.Abonelikler.Add(yeniAbonelik);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Üye başarıyla aktif edildi", paketAdi = paket.paket_adi });
            }
            catch (Exception ex)
            {
                var errorMessage = ex.InnerException?.Message ?? ex.Message;
                System.Diagnostics.Debug.WriteLine($"DEBUG - Detaylı Hata: {errorMessage}");
                System.Diagnostics.Debug.WriteLine($"DEBUG - Full Exception: {ex}");
                return BadRequest($"Üye aktif edilirken hata oluştu: {errorMessage}");
            }
        }
    }
    
}