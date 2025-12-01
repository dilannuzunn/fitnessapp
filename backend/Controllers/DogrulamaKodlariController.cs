using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Models;
using FitnessApp.Services;

namespace FitnessApp.Controllers

{
    [Route("api/[controller]")]
    [ApiController]
    public class DogrulamaKodlariController : ControllerBase
    {
        private readonly FitnessDbContext _context;
        private readonly MailService _mailService;

        public DogrulamaKodlariController(MailService mailService, FitnessDbContext context)
        {
            _mailService = mailService;
            _context = context;
        }

        [HttpPost("kod-gonder")]
        public async Task<IActionResult> SendCode([FromBody] EmailDto dto)
        {
            var email = dto.email.Trim().ToLower();

            var code = new Random().Next(100000, 999999).ToString();

            var record = new Dogrulamakodlari
            {
                email = email,
                kod = code,
                olusturma_zamani = DateTime.UtcNow,
                bitis_zamani = DateTime.UtcNow.AddMinutes(10),
                kullanildi = false
            };

            _context.Dogrulamakodlari.Add(record);
            await _context.SaveChangesAsync();

            await _mailService.SendEmailAsync(email, "Giriş Kodu", $"Giriş kodunuz: {code}");

            return Ok(new { message = "Kod e-postanıza gönderildi." });
        }

        [HttpPost("kod-dogrula")]
        public async Task<IActionResult> VerifyCode([FromBody] DogrulamaKoduDto dto)
        {
            var email = dto.Email.Trim().ToLower();
            var code = dto.Code;

            var record = await _context.Dogrulamakodlari
                .Where(x => x.email == email && x.kod == code && !x.kullanildi)
                .OrderByDescending(x => x.olusturma_zamani)
                .FirstOrDefaultAsync();

            if (record == null)
                return BadRequest(new { success = false, message = "Kod geçersiz." });

            if (record.bitis_zamani < DateTime.UtcNow)
                return BadRequest(new { success = false, message = "Kodun süresi dolmuş." });

            var user = await _context.kullanici.FirstOrDefaultAsync(x => x.email == email);
            if (user == null)
                return BadRequest(new { success = false, message = "Bu e-posta adresiyle kayıtlı kullanıcı bulunamadı." });

            // Kodun kullanıldığını işaretle
            record.kullanildi = true;
            await _context.SaveChangesAsync();

            return Ok(new
            {
                success = true,
                message = "Doğrulama başarılı.",
                user = new 
                {
                    id = user.kullanici_id,
                    ad = user.ad,
                    soyad = user.soyad,
                    email = user.email,
                    rol = user.rol.ToString(),
                    token = "temp_token_" + user.kullanici_id
                }
            });
        }

    }
}