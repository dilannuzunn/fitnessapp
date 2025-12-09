using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Models;
using FitnessApp.Data;
using FitnessApp.Dto;

namespace FitnessApp.Controllers.Antrenor
{
    [Route("api/[controller]")]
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

        // GET: api/HazirProgram/5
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
    // 1️⃣ HazirProgram oluştur
    var program = new HazirProgram
    {
        ProgramAdi = dto.ProgramAdi,
        AntrenorId = dto.AntrenorId,
        OlusturulmaTarihi = DateTime.UtcNow
    };

    // 2️⃣ Hareketleri join tabloya ekle
    foreach (var hareketId in dto.HareketIds)
    {
        var hpHareket = new HazirProgramHareket
        {
            ProgramId = program.ProgramId, // EF Core eklemeden 0 olabilir, Add sonrası Update gerekebilir
            HareketId = hareketId
        };
        program.Hareketler.Add(hpHareket);
    }

    // 3️⃣ Veritabanına ekle
    _context.HazirProgramlar.Add(program);
    await _context.SaveChangesAsync();

    return Ok(new { message = "Hazır program oluşturuldu", programId = program.ProgramId });
}
[HttpGet("UyePanel")]
public async Task<ActionResult<IEnumerable<object>>> GetHazirProgramlarForUye()
{
    var programlar = await _context.HazirProgramlar
        .Include(p => p.Hareketler)
        .ThenInclude(hp => hp.Hareket)
        .Select(p => new
        {
            p.ProgramId,
            p.ProgramAdi,
            p.AntrenorId,
            p.OlusturulmaTarihi,
            Hareketler = p.Hareketler.Select(h => new
            {
                h.Hareket!.hareket_id,
                h.Hareket.hareket_adi,
                h.Hareket.kategori,
                h.Hareket.zorluk_seviyesi,
                h.Hareket.hareket_media
            })
        })
        .ToListAsync();

    return Ok(programlar);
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
