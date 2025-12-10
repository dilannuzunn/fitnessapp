using FitnessApp.Data;
using FitnessApp.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace FitnessApp.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] 
    public class AntrenorController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public AntrenorController(FitnessDbContext context)
        {
            _context = context;
        }

        private int GetUserIdFromToken()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (userId == null)
                throw new Exception("Token içinde kullanıcı kimliği bulunamadı.");

            return int.Parse(userId);
        }

        // 1) -> Tüm antrenörler
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var list = await _context.AntrenorBilgiler.ToListAsync(); 
            return Ok(list);
        }

        // 2) -> token sahibinin antrenör bilgisi
        [HttpGet("my")]
        public async Task<IActionResult> GetMyInfo()
        {
            int userId = GetUserIdFromToken();

            // AntrenorBilgi ile Kullanici arasında fiziksel kolon yok!
            // Bu yüzden antrenor_id = kullanici_id eşlemesi yapılır.
            var antrenor = await _context.AntrenorBilgiler
                .FirstOrDefaultAsync(a => a.antrenor_id == userId);

            if (antrenor == null)
                return NotFound(new { message = "Bu kullanıcıya ait antrenör bilgisi yok." });

            return Ok(antrenor);
        }
    }
}
