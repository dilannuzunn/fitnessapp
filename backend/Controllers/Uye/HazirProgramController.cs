using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers.Uye
{
    [Route("api/uye/[controller]")]
    [ApiController]
    public class HazirProgramController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public HazirProgramController(FitnessDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetHazirProgramlarForUye()
        {
            var programlar = await _context.HazirProgramlar
                .Include(p => p.Hareketler)
                .ThenInclude(hp => hp.Hareket)
                .Select(p => new
                {
                    p.ProgramId,
                    p.ProgramAdi,
                    p.OlusturulmaTarihi,
                    Hareketler = p.Hareketler.Select(h => new
                    {
                        h.Hareket!.hareket_id,
                        h.Hareket.hareket_adi,
                        h.Hareket.zorluk_seviyesi,
                        h.Hareket.hareket_media
                    })
                })
                .ToListAsync();

            return Ok(programlar);
        }
        [HttpPost("ekle/{programId}")]
        public async Task<IActionResult> KullaniciProgramaEkle(int programId)
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            int kullaniciId = user.kullanici_id;

            var program = await _context.HazirProgramlar
                .FirstOrDefaultAsync(p => p.ProgramId == programId);

            if (program == null)
                return NotFound(new { success = false, message = "Program bulunamadı." });

            bool zatenVar = await _context.KullaniciProgramlar
                .AnyAsync(x => x.KullaniciId == kullaniciId && x.ProgramId == programId);

            if (zatenVar)
                return BadRequest(new { success = false, message = "Bu program zaten eklenmiş." });

            var yeni = new KullaniciProgram
            {
                KullaniciId = kullaniciId,
                ProgramId = programId
            };

            _context.KullaniciProgramlar.Add(yeni);
            await _context.SaveChangesAsync();

            return Ok(new { success = true, message = "Program başarıyla eklendi." });
        }
        [HttpDelete("sil/{programId}")]
        public async Task<IActionResult> KullaniciProgramSil(int programId)
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            int kullaniciId = user.kullanici_id;

            var kayit = await _context.KullaniciProgramlar
                .FirstOrDefaultAsync(x => x.KullaniciId == kullaniciId && x.ProgramId == programId);

            if (kayit == null)
                return NotFound(new { success = false, message = "Bu programa kayıtlı değilsiniz." });

            _context.KullaniciProgramlar.Remove(kayit);
            await _context.SaveChangesAsync();

            return Ok(new { success = true, message = "Program başarıyla silindi." });
        }
        [HttpGet("eklenen-programlar")]
        public async Task<IActionResult> GetEklenenProgramlar()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            var programlar = await _context.KullaniciProgramlar
                .Where(x => x.KullaniciId == user.kullanici_id)
                .Include(x => x.Program)
                    .ThenInclude(p => p.Hareketler)
                        .ThenInclude(ph => ph.Hareket)
                .Select(x => new
                {
                    ProgramId = x.Program.ProgramId,
                    ProgramAdi = x.Program.ProgramAdi,
                    Hareketler = x.Program.Hareketler.Select(h => new
                    {
                        HareketAdi = h.Hareket.hareket_adi,
                    }).ToList()
                })
                .ToListAsync();

            return Ok(programlar);
        }
        [HttpPost]
        public async Task<IActionResult> CreateHazirProgram([FromBody] HazirProgramDto dto)
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            var program = new HazirProgram
            {
                ProgramAdi = dto.ProgramAdi,
                AntrenorId = user.kullanici_id,   
                OlusturulmaTarihi = DateTime.Now
            };

            // 4️⃣ Hareketleri ekle
            program.Hareketler = dto.HareketIds
                .Select(id => new HazirProgramHareket
                {
                    HareketId = id
                })
                .ToList();

            // 5️⃣ Kaydet
            _context.HazirProgramlar.Add(program);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                success = true,
                message = "Hazır program oluşturuldu.",
                programId = program.ProgramId
            });
        }



    }
}