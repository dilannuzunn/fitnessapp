using FitnessApp.Data;
using FitnessApp.Helpers;
using FitnessApp.Models;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class KuponController : ControllerBase
    {
        private readonly FitnessDbContext _context;
        private readonly AuthHelper _authHelper;

        public KuponController(FitnessDbContext context, AuthHelper authHelper)
        {

            _context = context;
            _authHelper = authHelper;
        }
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var kuponlar = await _context.Set<KuponLimit>().ToListAsync();
            return Ok(kuponlar);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] KuponLimitDto dto)
        {
            if (dto == null)
                return BadRequest(new { message = "Geçersiz veri." });

            var kuponLimit = new KuponLimit
            {
                LimitGün = dto.GelmeSayisi,
                EkSüre = dto.EkSure
            };

            _context.Set<KuponLimit>().Add(kuponLimit);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Kupon limiti başarıyla oluşturuldu.", kuponId = kuponLimit.LimitId });
        }
        // PUT
        [HttpPut("{id}")]
        public async Task<IActionResult> GuncelleKuponLimit(int id, [FromBody] KuponLimitDto dto,
        [FromHeader(Name ="Authorization")] string token)
        {
            if (!Guid.TryParse(token, out Guid tokenGuid))
                return BadRequest("Token formatı geçersiz.");
            

            if (!await _authHelper.IsAdminAsync(tokenGuid))
                return Unauthorized("Bu işlemi yapmaya yetkiniz yok.");
            
            var kupon = await _context.Set<KuponLimit>().FirstOrDefaultAsync(k => k.LimitId == id);
            if (kupon == null)
            {
                return NotFound(new { message = "Kupon bulunamadı." });
            }

            kupon.LimitGün = dto.GelmeSayisi;
            kupon.EkSüre = dto.EkSure;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Kupon limiti başarıyla güncellendi.", yeniLimit = kupon.LimitGün });
        }
    }
}