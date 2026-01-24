using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Helpers;
using backend.Models;

[Route("api/admin/[controller]")]
public class GrupDersController : Controller
{
    private readonly FitnessDbContext _context;

    public GrupDersController(FitnessDbContext context)
    {
        _context = context;
    }

    // Sistem tarihinden başlayarak dersin hangi günü için o haftanın tarihini hesapla
    private static DateTime GetNextOccurrenceDate(string day)
    {
        var dayOfWeek = System.Globalization.CultureInfo.CurrentCulture.DateTimeFormat.DayNames;
        var dayIndex = System.Array.IndexOf(dayOfWeek, day);

        if (dayIndex == -1)
            return DateTime.Now;

        var today = DateTime.Now;
        var todayDayOfWeek = (int)today.DayOfWeek;
        var diff = dayIndex - todayDayOfWeek;

        // Eğer gün geçmiş ise bir sonraki haftanın o günü
        if (diff <= 0)
            diff += 7;

        return today.AddDays(diff);
    }
    [HttpGet("grup-ders")]
    public async Task<IActionResult> GetAll()
    {
        var dersler = await _context.GrupDersleri
            .Include(g => g.DersGunleri)
            .Include(g => g.DersAntrenor)
            .ToListAsync();

        var response = dersler.Select(d => new GrupDersResponseAdminDto
        {
            GrupDersId = d.GrupDersId,
            DersIsmi = d.DersIsmi,
            MaxKatilimci = d.MaxKatilimci,
            Aciklama = d.Aciklama,
            AntrenorId = d.DersAntrenor?.FirstOrDefault()?.AntrenorId,
            KatilimciSayisi = _context.DersKatilim.Count(k => k.DersId == d.GrupDersId),
            DersGunleri = d.DersGunleri.Select(g => new DersGunleriDto
            {
                Gun = g.Gun,
                BaslangicSaati = g.BaslangicSaati,
                BitisSaati = g.BitisSaati,
            }).ToList()
        }).ToList();

        return Ok(response);
    }


    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var ders = await _context.GrupDersleri
            .Include(g => g.DersGunleri)
            .Include(g => g.DersAntrenor)
            .FirstOrDefaultAsync(g => g.GrupDersId == id);
        if (ders == null) return NotFound();
        var response = new GrupDersResponseAdminDto
        {
            GrupDersId = ders.GrupDersId,
            DersIsmi = ders.DersIsmi,
            MaxKatilimci = ders.MaxKatilimci,
            Aciklama = ders.Aciklama,
            AntrenorId = ders.DersAntrenor?.FirstOrDefault()?.AntrenorId,
            KatilimciSayisi = _context.DersKatilim.Count(k => k.DersId == ders.GrupDersId),
            DersGunleri = ders.DersGunleri.Select(g => new DersGunleriDto
            {
                Gun = g.Gun,
                BaslangicSaati = g.BaslangicSaati,
                BitisSaati = g.BitisSaati,
                Tarih = GetNextOccurrenceDate(g.Gun)
            }).ToList()
        };

        return Ok(response);
    }

    [HttpPut("grup-ders/{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] GrupDersUpdateDto dto)
    {
        var ders = await _context.GrupDersleri
            .Include(g => g.DersGunleri)
            .Include(g => g.DersAntrenor)
            .FirstOrDefaultAsync(g => g.GrupDersId == id);

        if (ders == null)
            return NotFound(new { success = false, message = "Ders bulunamadı." });

        // Antrenör güncellemesi sadece AntrenorId gönderildiğinde yapılır
        if (dto.AntrenorId.HasValue && dto.AntrenorId.Value > 0)
        {
            var mevcutAntrenor = ders.DersAntrenor?.FirstOrDefault();
            if (mevcutAntrenor == null || mevcutAntrenor.AntrenorId != dto.AntrenorId.Value)
            {
                // Eski antrenör ilişkisini kaldır
                if (mevcutAntrenor != null)
                {
                    _context.DersAntrenor.Remove(mevcutAntrenor);
                }

                // Yeni antrenör ilişkisini ekle
                var yeniDersAntrenor = new DersAntrenor
                {
                    DersId = id,
                    AntrenorId = dto.AntrenorId.Value
                };
                _context.DersAntrenor.Add(yeniDersAntrenor);
            }
        }

        ders.DersIsmi = dto.DersIsmi;
        ders.Tarih = dto.Tarih;
        ders.MaxKatilimci = dto.MaxKatilimci;
        ders.Aciklama = dto.Aciklama;
        ders.UpdatedAt = DateTime.Now;

        _context.DersGunleri.RemoveRange(ders.DersGunleri);

        ders.DersGunleri = dto.DersGunleri.Select(g => new DersGunleri
        {
            Gun = g.Gun,
            BaslangicSaati = g.BaslangicSaati,
            BitisSaati = g.BitisSaati,
            GrupDersId = id
        }).ToList();

        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = "Ders başarıyla güncellendi." });
    }
    [HttpDelete("grup-ders/{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var ders = await _context.GrupDersleri
            .Include(g => g.DersGunleri)
            .FirstOrDefaultAsync(g => g.GrupDersId == id);

        if (ders == null)
            return NotFound(new { success = false, message = "Ders bulunamadı." });

        var katilimlar = await _context.DersKatilim
            .Where(k => k.DersId == id)
            .ToListAsync();

        if (katilimlar.Any())
            _context.DersKatilim.RemoveRange(katilimlar);

        var dersAntrenorleri = await _context.DersAntrenor
            .Where(da => da.DersId == id)
            .ToListAsync();

        if (dersAntrenorleri.Any())
            _context.DersAntrenor.RemoveRange(dersAntrenorleri);


        _context.DersGunleri.RemoveRange(ders.DersGunleri);


        _context.GrupDersleri.Remove(ders);

        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = "Ders ve tüm ilişkili veriler başarıyla silindi." });
    }



    [AdminAuthorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] GrupDersDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        if (dto == null)
            return BadRequest(new { message = "Gönderilen veri (dto) boş." });

        if (dto.AntrenorId <= 0)
            return BadRequest(new { message = "Geçerli bir AntrenorId giriniz." });

        if (dto.MaxKatilimci <= 0)
            return BadRequest(new { message = "MaxKatilimci 0'dan büyük olmalıdır." });

        if (dto.Gunler == null || !dto.Gunler.Any())
            return BadRequest(new { message = "En az bir gun bilgisi (Gunler) gönderilmelidir." });

        // Validate each gun entry times
        foreach (var g in dto.Gunler)
        {
            if (g == null)
                return BadRequest(new { message = "Gunler içinde geçersiz bir öğe var." });
            // Reject zero ticks coming from swagger default
            if (g.BaslangicSaati == TimeSpan.Zero && g.BitisSaati == TimeSpan.Zero)
                return BadRequest(new { message = $"{g.Gun} için başlangıç ve bitiş saatleri gönderilmemiş veya sıfır (Ticks=0)." });
            if (g.BaslangicSaati >= g.BitisSaati)
                return BadRequest(new { message = $"{g.Gun} için BaslangicSaati, BitisSaati'den önce olmalıdır." });
        }

        var calismaGunleri = await _context.AntrenorCalismaGunleri
            .Where(a => a.AntrenorId == dto.AntrenorId && a.Dolu == false)
            .Select(a => a.Gun)
            .ToListAsync();

        foreach (var gunDto in dto.Gunler)
        {
            if (string.IsNullOrWhiteSpace(gunDto.Gun) || !calismaGunleri.Contains(gunDto.Gun))
            {
                return BadRequest(new
                {
                    message = $"Antrenör bu gün çalışmıyor veya gün bilgisi eksik: {gunDto.Gun}"
                });
            }
        }

        foreach (var gunDto in dto.Gunler)
        {
            bool cakisma = await _context.DersGunleri
            .Include(d => d.GrupDers)
            .AnyAsync(d =>
                d.Gun == gunDto.Gun &&
                (d.GrupDers != null && d.GrupDers.DersAntrenor != null && d.GrupDers.DersAntrenor.Any(a => a.AntrenorId == dto.AntrenorId)) &&
                (
                    (gunDto.BaslangicSaati >= d.BaslangicSaati && gunDto.BaslangicSaati < d.BitisSaati) ||
                    (gunDto.BitisSaati > d.BaslangicSaati && gunDto.BitisSaati <= d.BitisSaati)
                )
            );

            if (cakisma)
            {
                return BadRequest(new
                {
                    message = $"{gunDto.Gun} günü için antrenörün bu saat aralığında başka dersi var."
                });
            }
        }

        var yeniDers = new GrupDers
        {
            DersIsmi = dto.DersIsmi,
            Tarih = dto.Tarih,
            MaxKatilimci = dto.MaxKatilimci,
            Aciklama = dto.Aciklama
        };

        _context.GrupDersleri.Add(yeniDers);
        await _context.SaveChangesAsync();

        var dersAntrenor = new DersAntrenor
        {
            DersId = yeniDers.GrupDersId,
            AntrenorId = dto.AntrenorId
        };

        _context.DersAntrenor.Add(dersAntrenor);
        await _context.SaveChangesAsync();

        foreach (var gunDto in dto.Gunler)
        {
            var dersGun = new DersGunleri
            {
                GrupDersId = yeniDers.GrupDersId,
                Gun = gunDto.Gun,
                BaslangicSaati = gunDto.BaslangicSaati,
                BitisSaati = gunDto.BitisSaati
            };

            _context.DersGunleri.Add(dersGun);
        }

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Grup dersi başarıyla oluşturuldu.",
            grupDersId = yeniDers.GrupDersId
        });
    }
}