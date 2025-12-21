using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Helpers;


namespace FitnessApp.Controllers.Uye
{
    [ApiController]
    [Route("api/uye/[controller]")]
    public class HareketController : Controller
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

    }
}