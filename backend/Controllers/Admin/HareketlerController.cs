using FitnessApp.Data;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;
using FitnessApp.Dto;
using FitnessApp.Helpers;

namespace FitnessApp.Controllers.Admin
{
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


        [HttpGet]
        public async Task<ActionResult<List<HareketDto>>> GetAllHareketler()
        {
            var hareketler = await _context.Hareketler
                .Include(h => h.KategoriHareketler)
                    .ThenInclude(kh => kh.Kategori)
                .Select(h => new HareketDto
                {
                    HareketId = h.hareket_id,
                    HareketAdi = h.hareket_adi,
                    ZorlukSeviyesi = h.zorluk_seviyesi.ToString(),
                    HareketMedia = h.hareket_media,
                    KategoriAdlari = h.KategoriHareketler
                        .Select(kh => kh.Kategori.KategoriAdi)
                        .ToList()

                })
                .ToListAsync();

            return Ok(hareketler);
        }



        // GET: api/hareket/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<HareketDto>> GetHareketById(int id)
        {
            var h = await _context.Hareketler
                .Include(h => h.KategoriHareketler)
                    .ThenInclude(kh => kh.Kategori)
                .FirstOrDefaultAsync(h => h.hareket_id == id);

            if (h == null)
                return NotFound(new { message = "Hareket bulunamadı." });

            var dto = new HareketDto
            {
                HareketId = h.hareket_id,
                HareketAdi = h.hareket_adi,
                ZorlukSeviyesi = h.zorluk_seviyesi.ToString(),
                HareketMedia = h.hareket_media,
                KategoriAdlari = h.KategoriHareketler
                    .Select(kh => kh.Kategori.KategoriAdi)
                    .ToList()
            };

            return Ok(dto);
        }



        [AdminAuthorize]
        [HttpPost]
        public async Task<ActionResult> CreateHareket(HareketDto dto)
        {
            if (!Enum.TryParse<zorluk_tipi>(dto.ZorlukSeviyesi, true, out var zorluk))
                return BadRequest(new { message = "Zorluk seviyesi hatalı" });

            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // 1️⃣ Hareket ekle
                var hareket = new Hareket
                {
                    hareket_adi = dto.HareketAdi.Trim(),
                    zorluk_seviyesi = zorluk,
                    hareket_media = dto.HareketMedia
                };

                _context.Hareketler.Add(hareket);
                await _context.SaveChangesAsync();

                // 2️⃣ Kategorileri işle
                foreach (var kategoriAdi in dto.KategoriAdlari.Distinct())
                {
                    var temizAd = kategoriAdi.Trim();

                    var kategori = await _context.Kategoriler
                        .FirstOrDefaultAsync(k =>
                            k.KategoriAdi.ToLower() == temizAd.ToLower());

                    // Yoksa otomatik ekle
                    if (kategori == null)
                    {
                        kategori = new Kategori
                        {
                            KategoriAdi = temizAd
                        };

                        _context.Kategoriler.Add(kategori);
                        await _context.SaveChangesAsync();
                    }

                    // 3️⃣ Ara tabloya bağla
                    _context.HareketKategoris.Add(new HareketKategori
                    {
                        HareketId = hareket.hareket_id,
                        KategoriId = kategori.KategoriId
                    });
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new { message = "Hareket ve kategoriler başarıyla eklendi" });
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }






 [AdminAuthorize]
[HttpPut("{id}")]
public async Task<ActionResult> UpdateHareket(int id, HareketDto dto)
{
    using var transaction = await _context.Database.BeginTransactionAsync();

    try
    {
        var hareket = await _context.Hareketler
            .Include(h => h.KategoriHareketler)
            .FirstOrDefaultAsync(h => h.hareket_id == id);

            if (hareket == null)
                return NotFound();

        if (!Enum.TryParse<zorluk_tipi>(dto.ZorlukSeviyesi, true, out var zorluk))
            return BadRequest("Zorluk seviyesi hatalı");

        hareket.hareket_adi = dto.HareketAdi;
        hareket.hareket_media = dto.HareketMedia;
        hareket.zorluk_seviyesi = zorluk;

        if (hareket.KategoriHareketler?.Any() == true)
            _context.HareketKategoris.RemoveRange(hareket.KategoriHareketler);

        foreach (var kategoriAdi in dto.KategoriAdlari.Distinct())
        {
            var temizAd = kategoriAdi.Trim();

            var kategori = await _context.Kategoriler
                .FirstOrDefaultAsync(k => k.KategoriAdi.ToLower() == temizAd.ToLower());

            if (kategori == null)
            {
                kategori = new Kategori { KategoriAdi = temizAd };
                _context.Kategoriler.Add(kategori);
            }

            _context.HareketKategoris.Add(new HareketKategori
            {
                HareketId = hareket.hareket_id,
                KategoriId = kategori.KategoriId
            });
        }

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return Ok(new { message = "Güncellendi" });
    }
    catch
    {
        await transaction.RollbackAsync();
        throw;
    }
}


        [AdminAuthorize]
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteHareket(int id)
        {
            var hareket = await _context.Hareketler
                .Include(h => h.KategoriHareketler)
                .FirstOrDefaultAsync(h => h.hareket_id == id);

            if (hareket == null)
                return NotFound();

            _context.HareketKategoris.RemoveRange(hareket.KategoriHareketler);
            _context.Hareketler.Remove(hareket);

            await _context.SaveChangesAsync();
            return Ok("Silindi");
        }



    }
}