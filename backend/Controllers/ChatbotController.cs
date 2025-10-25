using Microsoft.AspNetCore.Mvc;
using ChatbotBackend.Services;
using System.Threading.Tasks;

namespace ChatbotBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ChatbotController : ControllerBase
    {
        private readonly FirebaseService _firebaseService;

        public ChatbotController(FirebaseService firebaseService)
        {
            _firebaseService = firebaseService;
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetAll()
        {
            var data = await _firebaseService.GetAllAsync();
            return Ok(data);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            var data = await _firebaseService.GetByIdAsync(id);
            if (data == null)
                return NotFound("Belge bulunamadı.");
            return Ok(data);
        }

    }
}
