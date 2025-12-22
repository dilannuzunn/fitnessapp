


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
        var currentUser = HttpContext.Items["User"] as Kullanici;
        if (currentUser == null) return Unauthorized();

        // 1. Kullanıcının mesajını VT'ye kaydet
        var userMsg = new SohbetMesaj
        {
            KullaniciId = currentUser.kullanici_id,
            Role = "user",
            Icerik = request.Message
        };
        _context.SohbetGecmis.Add(userMsg);
        await _context.SaveChangesAsync();

        // 2. Geçmişi ve kullanıcı verilerini çek
        var history = await _context.SohbetGecmis
            .Where(x => x.KullaniciId == currentUser.kullanici_id)
            .OrderByDescending(x => x.tarih)
            .Take(10) // Sadece son 10 mesajı al (Token tasarrufu için)
            .ToListAsync();

        var userWithData = await _context.kullanici
            .Include(u => u.Olcumler)
            .FirstOrDefaultAsync(u => u.kullanici_id == currentUser.kullanici_id);

        // 3. AI'ya sor (Geçmişle birlikte)
        var aiResponse = await _groqService.ChatWithCoachAsync(userWithData, history, request.Message);

        // 4. AI'nın cevabını VT'ye kaydet
        var assistantMsg = new SohbetMesaj
        {
            KullaniciId = currentUser.kullanici_id,
            Role = "assistant",
            Icerik = aiResponse
        };
        _context.SohbetGecmis.Add(assistantMsg);
        await _context.SaveChangesAsync();

        return Ok(new { reply = aiResponse });
    }


    // Mesajı almak için basit bir sınıf
    public class ChatRequest { public string Message { get; set; } }

}
