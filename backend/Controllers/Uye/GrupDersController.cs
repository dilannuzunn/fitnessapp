using FitnessApp.Data;
using FitnessApp.Helpers;
using FitnessApp.Dto;
using static FitnessApp.Enums.Enums;
using backend.Models;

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

        // Sistem tarihinden başlayarak dersin hangi günü için en yakın tarihi hesapla
        // Antrenörün izini varsa sonraki haftaya kaydır
        private async Task<DateTime> GetNextOccurrenceDateAsync(string? day, int? antrenorId = null)
        {
            var dayOfWeek = System.Globalization.CultureInfo.CurrentCulture.DateTimeFormat.DayNames;
            var dayIndex = System.Array.IndexOf(dayOfWeek, day ?? "");

            if (dayIndex == -1)
                return DateTime.Now;

            var today = DateTime.Now;
            var todayDayOfWeek = (int)today.DayOfWeek;
            var diff = dayIndex - todayDayOfWeek;

            // Bugün ise 0, geçmişse gelecek hafta
            if (diff < 0)
                diff += 7;

            var calculatedDate = today.AddDays(diff);

            // ✅ YENİ: Antrenörün izin tarihleri arasında mı kontrol et
            if (antrenorId.HasValue)
            {
                var antrenorIzinleri = await _context.AntrenorIzin
                    .Where(x => x.AntrenorId == antrenorId.Value)
                    .Where(x => calculatedDate >= x.BaslangicTarihi && calculatedDate <= x.BitisTarihi)
                    .AnyAsync();

                if (antrenorIzinleri)
                {
                    // İzinli ise sonraki hafta (7 gün sonra) aynı gün
                    calculatedDate = calculatedDate.AddDays(7);
                }
            }

            return calculatedDate;
        }

        // Sistem tarihinden başlayarak dersin hangi günü için en yakın tarihi hesapla
        // Bugün varsa bugün, yoksa gelecek hafta
        private static DateTime GetNextOccurrenceDate(string? day)
        {
            var dayOfWeek = System.Globalization.CultureInfo.CurrentCulture.DateTimeFormat.DayNames;
            var dayIndex = System.Array.IndexOf(dayOfWeek, day ?? "");

            if (dayIndex == -1)
                return DateTime.Now;

            var today = DateTime.Now;
            var todayDayOfWeek = (int)today.DayOfWeek;
            var diff = dayIndex - todayDayOfWeek;

            // Bugün ise 0, geçmişse gelecek hafta
            if (diff < 0)
                diff += 7;

            return today.AddDays(diff);
        }
        [HttpGet("grup-ders")]
        public async Task<IActionResult> GetAll()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            if (user.rol != rol_tipi.uye)
                return Forbid("Bu işlemi gerçekleştirmek için üye olmalısınız.");

            // Kullanıcının katıldığı dersleri al (iptal olmayan)
            var kullaniciKatilimlari = await _context.DersKatilim
                .Where(x => x.KullaniciId == user.kullanici_id && !x.IptalMi) // ✅ İptal olmayan katılımlar
                .ToListAsync();

            // TÜM grup dersleri al (filtre yok!)
            var tümlüDersler = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .Include(g => g.DersAntrenor)
                    .ThenInclude(da => da.Antrenor)
                        .ThenInclude(a => a.antrenorbilgi)
                .ToListAsync();

            // Salon isimlerini önceden yükleyelim (N+1 sorgusunu önlemek için)
            var salonlar = await _context.Salonlar.ToListAsync();
            var salonDict = salonlar.ToDictionary(s => s.salon_id, s => s.ad);

            var response = new List<GrupDersResponseDto>();

            foreach (var d in tümlüDersler)
            {
                // Antrenör bilgisi (varsa) — ilk atanan antrenör
                var antrenorRel = d.DersAntrenor?.FirstOrDefault();
                var antrenor = antrenorRel?.Antrenor;
                string? antrenorAdi = null;
                string? salonAdi = null;
                int? antrenorId = null;

                if (antrenor != null)
                {
                    antrenorId = antrenor.kullanici_id;
                    antrenorAdi = string.IsNullOrWhiteSpace(antrenor.soyad)
                        ? antrenor.ad
                        : antrenor.ad + " " + antrenor.soyad;

                    var salonId = antrenor.antrenorbilgi?.salon_id;
                    if (salonId != null && salonDict.TryGetValue(salonId.Value, out var sadi))
                    {
                        salonAdi = sadi;
                    }
                }

                // ✅ YENİ: Her gün için tarih hesaplarken antrenörün izin durumunu kontrol et
                var dersGunleri = new List<DersGunleriDto>();
                foreach (var g in d.DersGunleri ?? new List<DersGunleri>())
                {
                    var gunTarihi = await GetNextOccurrenceDateAsync(g.Gun, antrenorId);
                    
                    var katildiMiBuTarihte = kullaniciKatilimlari.Any(x =>
                        x.DersId == d.GrupDersId &&
                        x.DersTarihi.HasValue &&
                        x.DersTarihi.Value.Date == gunTarihi.Date);

                    var iptalMiBuTarihte = kullaniciKatilimlari.Any(x =>
                        x.DersId == d.GrupDersId &&
                        x.DersTarihi.HasValue &&
                        x.DersTarihi.Value.Date == gunTarihi.Date &&
                        x.IptalMi);

                    dersGunleri.Add(new DersGunleriDto
                    {
                        Gun = g.Gun,
                        BaslangicSaati = g.BaslangicSaati,
                        BitisSaati = g.BitisSaati,
                        Tarih = gunTarihi,
                        KatildiMi = katildiMiBuTarihte,
                        IptalMi = iptalMiBuTarihte
                    });
                }

                var dto = new GrupDersResponseDto
                {
                    GrupDersId = d.GrupDersId,
                    DersIsmi = d.DersIsmi ?? string.Empty,
                    MaxKatilimci = d.MaxKatilimci,
                    Aciklama = d.Aciklama,
                    KatildiMi = kullaniciKatilimlari.Any(x => x.DersId == d.GrupDersId),
                    DersGunleri = dersGunleri
                        .OrderBy(dg => dg.Tarih)
                        .ToList(),
                    Tarih = dersGunleri.Count > 0
                        ? dersGunleri.OrderBy(dg => dg.Tarih).First().Tarih
                        : DateTime.Now,
                    AntrenorAdi = antrenorAdi,
                    SalonAdi = salonAdi
                };

                response.Add(dto);
            }

            return Ok(response
                .OrderBy(d => d.Tarih)
                .ToList());
        }

        [HttpPut("katil")]
        public async Task<IActionResult> DerseKatil([FromBody] DersKatilimRequestDto dto)
        {

            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            var ders = await _context.GrupDersleri
                .Include(d => d.DersGunleri)
                .FirstOrDefaultAsync(d => d.GrupDersId == dto.DersId);

            if (ders == null)
                return BadRequest(new { success = false, message = "Ders bulunamadı." });

            int mevcutKatilim = await _context.DersKatilim
                .CountAsync(x => x.DersId == dto.DersId && !x.IptalMi); // ✅ İptal olmayan katılımlar

            if (mevcutKatilim >= ders.MaxKatilimci)
                return BadRequest(new { success = false, message = "Ders kapasitesi dolu." });

            // Bu özel tarihte bu derse zaten katıldı mı kontrol et
            bool zatenKatilmis = await _context.DersKatilim
                .AnyAsync(x => x.DersId == dto.DersId
                             && x.KullaniciId == user.kullanici_id
                             && x.DersTarihi == dto.DersTarihi);

            if (zatenKatilmis)
                return BadRequest(new { success = false, message = "Bu derse bu tarihte zaten katıldınız." });

            // Randevu (özel ders) çakışma kontrolü
            // Kullanıcının bu tarihte bu saatlarda özel ders randevusu var mı kontrol et
            var dersGunuBilgisi = ders.DersGunleri?.FirstOrDefault();
            if (dersGunuBilgisi != null)
            {
                // Katılacağı tarihle ders saatlerini kombine et
                var lessonStart = dto.DersTarihi.Date.Add(dersGunuBilgisi.BaslangicSaati);
                var lessonEnd = dto.DersTarihi.Date.Add(dersGunuBilgisi.BitisSaati);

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

            var yeniKatilim = new Derskatilim
            {
                DersId = dto.DersId,
                KullaniciId = user.kullanici_id,
                KatilimTarihi = DateTime.Now,
                DersTarihi = dto.DersTarihi
            };

            _context.DersKatilim.Add(yeniKatilim);
            await _context.SaveChangesAsync();

            return Ok(new { success = true, message = "Derse katıldınız." });
        }

        [HttpGet("katildigi-dersler")]
        public async Task<IActionResult> GetUyeninKatildigiDersler()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { message = "Kullanıcı doğrulanamadı." });

            if (user.rol != rol_tipi.uye)
                return Forbid("Bu işlem için üye olmalısınız.");

            var katilimlar = await _context.DersKatilim
                .Where(x => x.KullaniciId == user.kullanici_id && !x.IptalMi) // ✅ İptal olmayan katılımlar
                .ToListAsync();

            if (!katilimlar.Any())
                return Ok(new List<GrupDersResponseUyeDto>());

            var dersIds = katilimlar.Select(x => x.DersId).ToList();


            var dersler = await _context.GrupDersleri
                .Include(d => d.DersGunleri)
                .Include(d => d.DersAntrenor)
                    .ThenInclude(da => da.Antrenor)
                        .ThenInclude(a => a.antrenorbilgi!)
                .Where(d => dersIds.Contains(d.GrupDersId))
                .ToListAsync();

            // Salon isimlerini önceden yükleyelim (N+1 sorgusunu önlemek için)
            var salonlar = await _context.Salonlar.ToListAsync();
            var salonDict = salonlar.ToDictionary(s => s.salon_id, s => s.ad);

            var response = new List<GrupDersResponseUyeDto>();

            foreach (var d in dersler)
            {
                // Antrenör bilgisi (varsa) — ilk atanan antrenör
                var antrenorRel = d.DersAntrenor?.FirstOrDefault();
                var antrenor = antrenorRel?.Antrenor;
                string? antrenorAdi = null;
                string? salonAdi = null;
                int? antrenorId = null;

                if (antrenor != null)
                {
                    antrenorId = antrenor.kullanici_id;
                    antrenorAdi = string.IsNullOrWhiteSpace(antrenor.soyad)
                        ? antrenor.ad
                        : antrenor.ad + " " + antrenor.soyad;

                    var salonId = antrenor.antrenorbilgi?.salon_id;
                    if (salonId != null && salonDict.TryGetValue(salonId.Value, out var sadi))
                    {
                        salonAdi = sadi;
                    }
                }

                // ✅ YENİ: Her gün için tarih hesaplarken antrenörün izin durumunu kontrol et
                var dersGunleri = new List<DersGunleriDto>();
                foreach (var g in d.DersGunleri ?? new List<DersGunleri>())
                {
                    var gunTarihi = await GetNextOccurrenceDateAsync(g.Gun, antrenorId);

                    var katildiMiBuTarihte = katilimlar.Any(k =>
                        k.DersId == d.GrupDersId &&
                        k.DersTarihi.HasValue &&
                        k.DersTarihi.Value.Date == gunTarihi.Date);

                    var iptalMiBuTarihte = katilimlar.Any(k =>
                        k.DersId == d.GrupDersId &&
                        k.DersTarihi.HasValue &&
                        k.DersTarihi.Value.Date == gunTarihi.Date &&
                        k.IptalMi);

                    // Sadece katıldığı ve gelecek dersleri ekle
                    if (katildiMiBuTarihte && gunTarihi >= DateTime.Now.Date)
                    {
                        dersGunleri.Add(new DersGunleriDto
                        {
                            Gun = g.Gun,
                            BaslangicSaati = g.BaslangicSaati,
                            BitisSaati = g.BitisSaati,
                            Tarih = gunTarihi,
                            KatildiMi = katildiMiBuTarihte,
                            IptalMi = iptalMiBuTarihte
                        });
                    }
                }

                if (dersGunleri.Any())
                {
                    response.Add(new GrupDersResponseUyeDto
                    {
                        GrupDersId = d.GrupDersId,
                        DersIsmi = d.DersIsmi ?? string.Empty,
                        Aciklama = d.Aciklama,
                        MaxKatilimci = d.MaxKatilimci,
                        KatilimTarihi = katilimlar.First(k => k.DersId == d.GrupDersId).KatilimTarihi,
                        AntrenorAdi = antrenorAdi,
                        SalonAdi = salonAdi,
                        DersGunleri = dersGunleri
                            .OrderBy(dg => dg.Tarih)
                            .ToList()
                    });
                }
            }

            return Ok(response
                .OrderBy(r => r.DersGunleri.FirstOrDefault()?.Tarih)
                .ToList());
        }
        [HttpDelete("Cikis/{dersId}")]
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