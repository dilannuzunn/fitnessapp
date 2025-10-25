using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;
[ApiController]
[Route("api/[controller]")]
public class HareketController : ControllerBase
{
    private readonly FitnessDbContext _context;

    public HareketController(FitnessDbContext context)
    {
        _context = context;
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
                ZorlukSeviyesi = h.zorluk_seviyesi.ToString(), // JSON string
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
    [HttpPost]
    public async Task<ActionResult> CreateHareket(HareketDto dto)
    {
        // Aynı isimde bir hareket var mı kontrol et
        var mevcutHareket = await _context.Hareketler
            .FirstOrDefaultAsync(h => h.hareket_adi.ToLower() == dto.HareketAdi.ToLower());

        if (mevcutHareket != null)
        {
            return BadRequest(new { message = "Bu isimde bir hareket zaten mevcut." });
        }

        // Yeni hareket oluştur
        var hareket = new Hareket
        {
            hareket_adi = dto.HareketAdi,
            kategori = dto.Kategori,
            zorluk_seviyesi = Enum.Parse<zorluk_tipi>(dto.ZorlukSeviyesi),
            hareket_media = dto.HareketMedia
        };

        _context.Hareketler.Add(hareket);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetHareketById), new { id = hareket.hareket_id }, new { message = "Hareket başarıyla eklendi." });

    }

}
