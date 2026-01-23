using System.Security.Claims;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Data;

public class TokenAuthMiddleware
{
    private readonly RequestDelegate _next;

    public TokenAuthMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, FitnessDbContext db)
    {
        Console.WriteLine("[Middleware] TokenAuth çalıştı.");

        if (!context.Request.Headers.TryGetValue("Authorization", out var headerValue))
        {
            await _next(context);
            return;
        }

        string authHeader = headerValue.ToString();
        Guid token;

        // 1) Sadece GUID verilmişse
        if (Guid.TryParse(authHeader, out token)) { }

        // 2) Bearer Token formatındaysa
        else if (authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase) &&
                 Guid.TryParse(authHeader.Substring("Bearer ".Length).Trim(), out token)) { }

        else
        {
            await Unauthorized(context, "Token formatı hatalı.");
            return;
        }

        // 3) Token DB'de var mı?
        var user = await db.kullanici
            .Include(x => x.Abonelikler).ThenInclude(a => a.Paket)
            .Include(x => x.antrenorbilgi)
            .FirstOrDefaultAsync(x => x.token == token);

        if (user == null)
        {
            await Unauthorized(context, "Geçersiz token.");
            return;
        }

        Console.WriteLine($"Token doğrulandı. Kullanıcı: {user.ad}");

        // Claims
        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, user.kullanici_id.ToString()),
            new Claim("userId", user.kullanici_id.ToString()),
            new Claim(ClaimTypes.Role, user.rol.ToString()),
            new Claim(ClaimTypes.Name, $"{user.ad} {user.soyad}")
        };
        var identity = new ClaimsIdentity(claims, "ApiToken");
        context.User = new ClaimsPrincipal(identity);

        context.Items["User"] = user;

        await _next(context);
    }

    private async Task Unauthorized(HttpContext context, string message)
    {
        context.Response.StatusCode = 401;
        context.Response.ContentType = "application/json";

        var payload = JsonSerializer.Serialize(new { success = false, message });
        await context.Response.WriteAsync(payload);
    }
}
