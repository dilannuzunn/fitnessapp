using FitnessApp.Data;
using FitnessApp.Helpers;
using FitnessApp.Models;
using FitnessApp.Dto;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers.Uye
{
    [Route("api/uye/[controller]")]
    public class GrupDersController : ControllerBase
    {
        private readonly FitnessDbContext _context;
        private readonly AuthHelper _authHelper;

        public GrupDersController(FitnessDbContext context, AuthHelper authHelper)
        {
            _context = context;
            _authHelper = authHelper;

        }
        [HttpGet("grup-ders")]
        public async Task<IActionResult> GetAll()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });
            
            if (user.rol != rol_tipi.uye)
                return Forbid("Bu işlemi gerçekleştirmek için üye olmalısınız.");

            var dersler = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .Include(g => g.DersAntrenor)
                    .ThenInclude(da => da.Antrenor)
                        .ThenInclude(a => a.antrenorbilgi)
                .ToListAsync();

            // Salon isimlerini önceden yükleyelim (N+1 sorgusunu önlemek için)
            var salonlar = await _context.Salonlar.ToListAsync();
            var salonDict = salonlar.ToDictionary(s => s.salon_id, s => s.ad);

            var kullaniciKatilimlari = await _context.DersKatilim
                .Where(x => x.KullaniciId == user.kullanici_id)
                .Select(x => x.DersId)
                .ToListAsync();

            var response = dersler.Select(d =>
            {
                // Antrenör bilgisi (varsa) — ilk atanan antrenör
                var antrenorRel = d.DersAntrenor?.FirstOrDefault();
                var antrenor = antrenorRel?.Antrenor;
                string? antrenorAdi = null;
                string? salonAdi = null;

                if (antrenor != null)
                {
                    antrenorAdi = string.IsNullOrWhiteSpace(antrenor.soyad)
                        ? antrenor.ad
                        : antrenor.ad + " " + antrenor.soyad;

                    var salonId = antrenor.antrenorbilgi?.salon_id;
                    if (salonId != null && salonDict.TryGetValue(salonId.Value, out var sadi))
                    {
                        salonAdi = sadi;
                    }
                }

                return new GrupDersResponseDto
                {
                    GrupDersId = d.GrupDersId,
                    Tarih = d.Tarih,
                    MaxKatilimci = d.MaxKatilimci,
                    Aciklama = d.Aciklama,
                    KatildiMi = kullaniciKatilimlari.Contains(d.GrupDersId),
                    DersGunleri = d.DersGunleri.Select(g => new DersGunleriDto
                    {
                        Gun = g.Gun,
                        BaslangicSaati = g.BaslangicSaati,
                        BitisSaati = g.BitisSaati
                    }).ToList(),
                    AntrenorAdi = antrenorAdi,
                    SalonAdi = salonAdi
                };
            });



            return Ok(response);
        }

        [HttpPut("katil/{dersId}")]
        public async Task<IActionResult> DerseKatil(int dersId)
        {

            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            var ders = await _context.GrupDersleri
                .Include(d => d.DersGunleri)
                .FirstOrDefaultAsync(d => d.GrupDersId == dersId);

            if (ders == null)
                return BadRequest(new { success = false, message = "Ders bulunamadı." });

            int mevcutKatilim = await _context.DersKatilim.CountAsync(x => x.DersId == dersId);

            if (mevcutKatilim >= ders.MaxKatilimci)
                return BadRequest(new { success = false, message = "Ders kapasitesi dolu." });


            bool zatenKatilmis = await _context.DersKatilim
                .AnyAsync(x => x.DersId == dersId && x.KullaniciId == user.kullanici_id);

            if (zatenKatilmis)
                return BadRequest(new { success = false, message = "Bu derse zaten katıldınız." });

            // Randevu (özel ders) çakışma kontrolü
            // Eğer grup dersinin DersGunleri varsa, her bir gün için kullanıcının özel randevularıyla zaman çatışması var mı diye kontrol et
            if (ders.DersGunleri != null && ders.DersGunleri.Any())
            {
                foreach (var g in ders.DersGunleri)
                {
                    // Ders tarihinin gününe göre tam DateTime aralığını oluştur
                    var lessonStart = ders.Tarih.Date.Add(g.BaslangicSaati);
                    var lessonEnd = ders.Tarih.Date.Add(g.BitisSaati);

                    var conflict = await _context.randevular
                        .Include(r => r.Randevuuye)
                        .Where(r => r.Randevuuye != null && r.Randevuuye.UyeId == user.kullanici_id
                                    && r.Tur == randevu_tur_enum.ozel
                                    && r.Durum != randevu_durum_enum.iptal
                                    && r.BaslangicZamani < lessonEnd
                                    && r.BitisZamani > lessonStart)
                        .AnyAsync();

                    if (conflict)
                    {
                        return BadRequest(new { success = false, message = "Bu zaman aralığında kayıtlı bir özel randevunuz (özel dersiniz) bulunduğu için bu grup dersine katılamazsınız." });
                    }
                }
            }

            var yeniKatilim = new Derskatilim
            {
                DersId = dersId,
                KullaniciId = user.kullanici_id,
                KatilimTarihi = DateTime.Now
            };

            _context.DersKatilim.Add(yeniKatilim);
            await _context.SaveChangesAsync();

            return Ok(new { success = true, message = "Derse katıldınız." });
        }

         [HttpGet("uye/katildigi-dersler")]
        public async Task<IActionResult> GetUyeninKatildigiDersler()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { message = "Kullanıcı doğrulanamadı." });

            if (user.rol != rol_tipi.uye)
                return Forbid("Bu işlem için üye olmalısınız.");

            var katilimlar = await _context.DersKatilim
                .Where(x => x.KullaniciId == user.kullanici_id)
                .ToListAsync();

            if (!katilimlar.Any())
                return Ok(new List<GrupDersResponseUyeDto>());

            var dersIds = katilimlar.Select(x => x.DersId).ToList();


            var dersler = await _context.GrupDersleri
                .Include(d => d.DersGunleri)
                .Where(d => dersIds.Contains(d.GrupDersId))
                .ToListAsync();

            var response = dersler.Select(d => new GrupDersResponseUyeDto
            {
                GrupDersId = d.GrupDersId,
                DersIsmi = d.DersIsmi ?? string.Empty,
                Tarih = d.Tarih,
                Aciklama = d.Aciklama,
                MaxKatilimci = d.MaxKatilimci,
                KatilimTarihi = katilimlar.First(k => k.DersId == d.GrupDersId).KatilimTarihi,
                DersGunleri = d.DersGunleri.Select(g => new DersGunleriDto
                {
                    Gun = g.Gun,
                    BaslangicSaati = g.BaslangicSaati,
                    BitisSaati = g.BitisSaati
                }).ToList()
            });

            return Ok(response);
        }[HttpDelete("Cikis/{dersId}")]
        public async Task<IActionResult> DerstenCik(int dersId)
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            var ders = await _context.GrupDersleri
                .FirstOrDefaultAsync(d => d.GrupDersId == dersId);

            if (ders == null)
                return BadRequest(new { success = false, message = "Ders bulunamadı." });

            var katilim = await _context.DersKatilim
                .FirstOrDefaultAsync(x => x.DersId == dersId && x.KullaniciId == user.kullanici_id);

            if (katilim == null)
                return BadRequest(new { success = false, message = "Bu derse katılmamışsınız." });

            _context.DersKatilim.Remove(katilim);
            await _context.SaveChangesAsync();

            return Ok(new { success = true, message = "Dersten başarıyla çıkıldı." });
        }

        
    }
}