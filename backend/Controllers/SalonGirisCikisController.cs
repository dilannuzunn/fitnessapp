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
        [HttpGet("son-girisler")]
        public IActionResult GetLastEntries()
        {
            var lastEntries = _context.SalonGirisCikislar
                .GroupBy(x => x.KullaniciId)
                .Select(g => g
                    .OrderByDescending(x => x.GirisZamani)
                    .FirstOrDefault())
                .ToList();

            return Ok(lastEntries);
        }
    }
}
