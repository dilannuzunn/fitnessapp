using Microsoft.AspNetCore.Mvc;
using FitnessApp.Data;


namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SalonGirisCikisController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public SalonGirisCikisController(FitnessDbContext context)
        {
            _context = context;
        }

        // 🔹 Her kullanıcının son giriş kaydı
        [HttpGet("son-giris")]
        public IActionResult GetLast10Entries()
        {
            var last10Entries = _context.SalonGirisCikislar
                .Where(x => x.Durum == Enums.Enums.giris_durum_enum.giris)
                .OrderByDescending(x => x.GirisZamani) 
                .Take(10)                               
                .ToList();

            return Ok(last10Entries);
        }


    }
}