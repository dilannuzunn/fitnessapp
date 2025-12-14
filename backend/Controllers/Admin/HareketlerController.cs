using FitnessApp.Data;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;
using FitnessApp.Dto;
using FitnessApp.Helpers;

[ApiController]
[Route("api/admin/[controller]")]
public class HareketController : ControllerBase
{
    private readonly FitnessDbContext _context;
    private readonly AuthHelper _authHelper;

    public HareketController(FitnessDbContext context, AuthHelper authHelper)
    {
        _context = context;
        _authHelper = authHelper;
    }

    // GET: api/hareket
    [HttpGet]
    public async Task<ActionResult<List<HareketDto>>> GetAllHareketler()
    {
        var hareketler = await _context.Hareketler
            .Select(h => new HareketDto
            {
                HareketId = h.hareket_id,
                HareketAdi = h.hareket_adi,
                Kategori = h.kategori,
                ZorlukSeviyesi = h.zorluk_seviyesi.ToString(),
                HareketMedia = h.hareket_media
            })
            .ToListAsync();

        return Ok(hareketler);
    }

    // GET: api/hareket/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<HareketDto>> GetHareketById(int id)
    {
        var h = await _context.Hareketler.FindAsync(id);
        if (h == null) return NotFound();

        var dto = new HareketDto
        {
            HareketId = h.hareket_id,
            HareketAdi = h.hareket_adi,
            Kategori = h.kategori,
            ZorlukSeviyesi = h.zorluk_seviyesi.ToString(),
            HareketMedia = h.hareket_media
        };

        return Ok(dto);
    }

    [AdminAuthorize]
    [HttpPost]
    public async Task<ActionResult> CreateHareket(HareketDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.HareketAdi))
            return BadRequest(new { message = "Hareket adı boş olamaz." });

        var mevcutHareket = await _context.Hareketler
            .FirstOrDefaultAsync(h => h.hareket_adi.ToLower() == dto.HareketAdi.ToLower());

        if (mevcutHareket != null)
            return BadRequest(new { message = "Bu isimde bir hareket zaten mevcut." });

        if (!Enum.TryParse<zorluk_tipi>(dto.ZorlukSeviyesi, true, out var zorluk))
            return BadRequest(new { message = "Geçersiz zorluk seviyesi değeri." });

        var hareket = new Hareket
        {
            hareket_adi = dto.HareketAdi,
            kategori = dto.Kategori,
            zorluk_seviyesi = zorluk,
            hareket_media = dto.HareketMedia
        };

        _context.Hareketler.Add(hareket);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetHareketById), new { id = hareket.hareket_id },
            new { message = "Hareket başarıyla eklendi." });
    }

    [AdminAuthorize]
    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateHareket(int id, HareketDto dto)
    {
        var hareket = await _context.Hareketler.FindAsync(id);
        if (hareket == null)
            return NotFound(new { message = "Hareket bulunamadı." });

        if (!string.IsNullOrWhiteSpace(dto.HareketAdi))
            hareket.hareket_adi = dto.HareketAdi;

        hareket.kategori = dto.Kategori;

        if (!string.IsNullOrWhiteSpace(dto.ZorlukSeviyesi))
        {
            if (!Enum.TryParse<zorluk_tipi>(dto.ZorlukSeviyesi, true, out var zorluk))
                return BadRequest(new { message = "Geçersiz zorluk seviyesi değeri." });
            hareket.zorluk_seviyesi = zorluk;
        }

        hareket.hareket_media = dto.HareketMedia;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Hareket güncellendi." });
    }
    [AdminAuthorize]
[HttpGet("kategoriler")]
public async Task<IActionResult> GetHareketKategoriler()
{
    var kategoriler = await _context.Hareketler
        .Where(h => h.kategori != null && h.kategori != "")
        .Select(h => h.kategori!)
        .Distinct()
        .OrderBy(k => k)
        .ToListAsync();

    return Ok(kategoriler);
}

    [AdminAuthorize]
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteHareket(int id)
    {
        var hareket = await _context.Hareketler.FindAsync(id);
        if (hareket == null)
            return NotFound(new { message = "Hareket bulunamadı." });

        _context.Hareketler.Remove(hareket);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Hareket başarıyla silindi." });
    }
}
