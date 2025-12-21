


using FitnessApp.Data;
using FitnessApp.Models;

[ApiController]
[Route("api/chat")]
public class ChatController : ControllerBase
{
    private readonly GroqService _groqService;
    private readonly FitnessDbContext _context;

    public ChatController(GroqService groq, FitnessDbContext context)
    {
        _groqService = groq;
        _context = context;
    }
    [HttpPost("ask-coach")]
    public async Task<IActionResult> AskCoach([FromBody] ChatRequest request)
    {
        // 1. Middleware'den kullanıcıyı al
        var currentUser = HttpContext.Items["User"] as Kullanici;
        if (currentUser == null) return Unauthorized();

        // 2. Verileri tazelemek için DB'den çek (Ölçümlerle birlikte)
        var userWithData = await _context.kullanici
            .Include(u => u.Olcumler)
            .FirstOrDefaultAsync(u => u.kullanici_id == currentUser.kullanici_id);

        // 3. AI'ya mesajı ve kullanıcı profilini gönder
        var response = await _groqService.ChatWithCoachAsync(userWithData, request.Message);

        return Ok(new { reply = response });
    }

    // Mesajı almak için basit bir sınıf
    public class ChatRequest { public string Message { get; set; } }

}
