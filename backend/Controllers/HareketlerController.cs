using Microsoft.AspNetCore.Mvc;
using FitnessApp.Services;
using System.Threading.Tasks;

namespace FitnessApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HareketlerController : ControllerBase
    {
        private readonly PostgreSqlService _postgresService;

        public HareketlerController(PostgreSqlService postgresService)
        {
            _postgresService = postgresService;
        }

        [HttpGet]
        public async Task<IActionResult> GetHareketler()
        {
            var hareketler = await _postgresService.GetHareketlerAsync();
            return Ok(hareketler);
        }
    }
}
