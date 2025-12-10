using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Models;
using FitnessApp.Data;
using FitnessApp.Dto;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Controllers.Antrenor
{
    [Route("api/antrenor/[controller]")]
    [ApiController]
    public class HazirProgramController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public HazirProgramController(FitnessDbContext context)
        {
            _context = context;
        }

        // GET: api/HazirProgram
        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetHazirProgramlar()
        {
            var programlar = await _context.HazirProgramlar
                .Include(p => p.Hareketler)
                .ThenInclude(hp => hp.Hareket)
                .Select(p => new
                {
                    p.ProgramId,
                    p.ProgramAdi,
                    p.AntrenorId,
                    OlusturulmaTarihi = p.OlusturulmaTarihi,
                    HareketSayisi = p.Hareketler.Count
                })
                .ToListAsync();

            return Ok(programlar);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetHazirProgram(int id)
        {
            var program = await _context.HazirProgramlar
                .Include(p => p.Hareketler)
                .ThenInclude(hp => hp.Hareket)
                .Where(p => p.ProgramId == id)
                .Select(p => new
                {
                    p.ProgramId,
                    p.ProgramAdi,
                    p.AntrenorId,
                    OlusturulmaTarihi = p.OlusturulmaTarihi,
                    Hareketler = p.Hareketler.Select(h => new
                    {
                        h.Hareket!.hareket_id,
                        h.Hareket.hareket_adi,
                        h.Hareket.kategori,
                        h.Hareket.zorluk_seviyesi,
                        h.Hareket.hareket_media
                    })
                })
                .FirstOrDefaultAsync();

            if (program == null)
                return NotFound("Hazır program bulunamadı.");

            return Ok(program);
        }

        // POST: api/HazirProgram
        [HttpPost]
        public async Task<IActionResult> CreateHazirProgram([FromBody] HazirProgramDto dto)
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { success = false, message = "Kullanıcı doğrulanamadı." });

            if (user.rol != rol_tipi.antrenor)
                return Forbid("Hazır program oluşturmak için antrenör olmalısınız.");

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


        // DELETE: api/HazirProgram/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteHazirProgram(int id)
        {
            var program = await _context.HazirProgramlar.FindAsync(id);
            if (program == null)
                return NotFound("Hazır program bulunamadı.");

            // Önce ilişkili hareketleri sil
            var hareketler = _context.HazirProgramHareketler.Where(h => h.ProgramId == id);
            _context.HazirProgramHareketler.RemoveRange(hareketler);

            _context.HazirProgramlar.Remove(program);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
