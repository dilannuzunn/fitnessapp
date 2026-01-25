using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Helpers;
using backend.Models;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers.Antrenor
{
    [Route("api/antrenor/[controller]")]
    public class GrupDersController : ControllerBase
    {
        private readonly FitnessDbContext _context;
        private readonly AuthHelper _authHelper;

        public GrupDersController(FitnessDbContext context, AuthHelper authHelper)
        {
            _context = context;
            _authHelper = authHelper;
        }

        // Sistem tarihinden başlayarak dersin hangi günü için o haftanın tarihini hesapla
        private static DateTime GetNextOccurrenceDate(string day)
        {
            if (string.IsNullOrWhiteSpace(day))
                return DateTime.Now;

            // Türkçe gün isimleri mapping
            var dayMap = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)
            {
                { "Pazartesi", 1 },
                { "Salı", 2 },
                { "Çarşamba", 3 },
                { "Perşembe", 4 },
                { "Cuma", 5 },
                { "Cumartesi", 6 },
                { "Pazar", 0 }
            };

            if (!dayMap.TryGetValue(day, out var targetDayOfWeek))
                return DateTime.Now;

            var today = DateTime.Now;
            var todayDayOfWeek = (int)today.DayOfWeek;
            var diff = targetDayOfWeek - todayDayOfWeek;

            // Bugünse 0, geçmişse veya gelecekse ilerleme
            if (diff < 0)
                diff += 7;

            return today.AddDays(diff);
        }
        [HttpGet("grup-ders")]
        public async Task<IActionResult> GetAll()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { message = "Kullanıcı doğrulanamadı." });

            if (user.rol != rol_tipi.antrenor)
                return Forbid("Bu işlem için antrenör olmalısınız.");

            var today = DateTime.Now;
            var startDate = today.Date; // Bugünden başla
            var endDate = today.AddDays(14).Date; // 2 hafta sonrasına kadar

            Console.WriteLine($"🔍 [GrupDersController] Antrenör ID: {user.kullanici_id}, Adı: {user.ad} {user.soyad}");
            Console.WriteLine($"📅 Tarih Aralığı: {startDate:dd.MM.yyyy} - {endDate:dd.MM.yyyy}");

            // Sadece bu antrenöre ait dersleri getir
            var dersler = await _context.GrupDersleri
                .Include(g => g.DersGunleri)
                .Include(g => g.DersAntrenor)
                .Where(g => g.DersAntrenor.Any(da => da.AntrenorId == user.kullanici_id))
                .ToListAsync();

            Console.WriteLine($"📚 Antrenöre ait toplam derler: {dersler.Count}");

            var result = new List<GrupDersResponseUyeDto>();

            foreach (var g in dersler)
            {
                Console.WriteLine($"  📖 İşlenen Ders: {g.DersIsmi} (ID: {g.GrupDersId})");
                var dersGunleri = new List<DersGunleriDto>();

                foreach (var dg in g.DersGunleri)
                {
                    var dersTarihi = GetNextOccurrenceDate(dg.Gun ?? "");
                    Console.WriteLine($"    📅 Gün: {dg.Gun}, Hesaplanan Tarih: {dersTarihi:dd.MM.yyyy}");
                    
                    // Tarihe göre filtreleme: 2 hafta içindeki dersler
                    if (dersTarihi < startDate || dersTarihi > endDate)
                    {
                        Console.WriteLine($"      ⏭️  Tarih aralığı dışında, atlanıyor");
                        continue;
                    }

                    // O gün için katılımcıları getir
                    var katilimcilar = await _context.Derskatilim
                        .Where(k => k.DersId == g.GrupDersId &&
                               k.DersTarihi.HasValue &&
                               k.DersTarihi.Value.Date == dersTarihi.Date)
                        .Include(k => k.Kullanici)
                        .OrderByDescending(k => k.KatilimTarihi)
                        .ToListAsync();

                    Console.WriteLine($"      👥 Katılımcı Sayısı: {katilimcilar.Count}");

                    dersGunleri.Add(new DersGunleriDto
                    {
                        Gun = dg.Gun,
                        BaslangicSaati = dg.BaslangicSaati,
                        BitisSaati = dg.BitisSaati,
                        Tarih = dersTarihi,
                        KatilimciSayisi = katilimcilar.Count,
                        Son5Katilimci = katilimcilar
                            .Take(5)
                            .Select(k => new KatilimciDto
                            {
                                Ad = k.Kullanici?.ad,
                                Soyad = k.Kullanici?.soyad,
                                Fotograf = k.Kullanici?.Fotograf
                            })
                            .ToList()
                    });
                }

                if (dersGunleri.Any())
                {
                    result.Add(new GrupDersResponseUyeDto
                    {
                        GrupDersId = g.GrupDersId,
                        DersIsmi = g.DersIsmi ?? "",
                        Aciklama = g.Aciklama,
                        MaxKatilimci = g.MaxKatilimci,
                        DersGunleri = dersGunleri,
                        KatilimTarihi = await _context.Derskatilim
                            .Where(k => k.DersId == g.GrupDersId)
                            .OrderByDescending(k => k.KatilimTarihi)
                            .Select(k => k.KatilimTarihi)
                            .FirstOrDefaultAsync()
                    });
                }
            }

            Console.WriteLine($"✅ Döndürülen Derler: {result.Count}");
            return Ok(result);
        }

        [HttpGet("{dersId}/son-5-katilimci")]
        public async Task<IActionResult> GetDersSonBesKatilimci(int dersId)
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { message = "Kullanıcı doğrulanamadı." });

            if (user.rol != rol_tipi.antrenor)
                return Forbid("Bu işlem için antrenör olmalısınız.");

            // 1️⃣ Ders gerçekten bu antrenöre ait mi?
            bool dersAntrenoreAitMi = await _context.DersAntrenor
                .AnyAsync(x => x.DersId == dersId && x.AntrenorId == user.kullanici_id);

            if (!dersAntrenoreAitMi)
                return BadRequest(new { message = "Bu ders size ait değil." });

            var sonKatilimcilar = await _context.Derskatilim
                .Where(k => k.DersId == dersId)
                .Include(k => k.Kullanici)
                .OrderByDescending(k => k.KatilimTarihi)
                .Take(5)
                .Select(k => new
                {
                    ad = k.Kullanici!.ad,
                    soyad = k.Kullanici!.soyad,
                    fotograf = k.Kullanici!.Fotograf
                })
                .ToListAsync();

            return Ok(sonKatilimcilar);
        }
    }
}
