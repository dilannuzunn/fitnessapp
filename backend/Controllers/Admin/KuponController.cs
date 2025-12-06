using FitnessApp.Data;
using FitnessApp.Helpers;
using FitnessApp.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/admin/[controller]")]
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
        public async Task<IActionResult> GetKuponLimit()
        {
            var kupon = await _context.Set<KuponLimit>().FirstOrDefaultAsync();
            if (kupon == null)
                return NotFound(new { message = "Kupon limiti bulunamadı." });

            return Ok(new
            {
                kupon.LimitId,
                kupon.LimitGün,
                kupon.EkSüre
            });
        }
        [AdminAuthorize]
        [HttpPut]
        public async Task<IActionResult> UpdateKuponLimit([FromBody] KuponLimitDto dto)
        {
            var kupon = await _context.Set<KuponLimit>().FirstOrDefaultAsync();

            if (kupon == null)
            {
                kupon = new KuponLimit
                {
                    LimitGün = dto.GelmeSayisi,
                    EkSüre = dto.EkSure
                };
                _context.Set<KuponLimit>().Add(kupon);
            }
            else
            {
                kupon.LimitGün = dto.GelmeSayisi;
                kupon.EkSüre = dto.EkSure;
            }

            await _context.SaveChangesAsync();

            return Ok(new 
            { 
                message = "Kupon limiti başarıyla güncellendi.", 
                kupon = new { kupon.LimitId, kupon.LimitGün, kupon.EkSüre } 
            });
        }
    }
}
