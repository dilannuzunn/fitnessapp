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
        private readonly IConfiguration _configuration;
        

        public DogrulamaKodlariController(MailService mailService, FitnessDbContext context, IConfiguration configuration)
        {
            _mailService = mailService;
            _context = context;
            _configuration = configuration;
            Console.WriteLine("CONNECTED DB: " + _context.Database.GetDbConnection().Database);
            Console.WriteLine("CONNECTED HOST: " + _context.Database.GetDbConnection().DataSource);

        }


       [HttpPost("kod-gonder")]
        public async Task<IActionResult> SendCode([FromBody] EmailDto dto)
        {
            var email = dto.email.Trim().ToLower();

            bool testMode = _configuration.GetValue<bool>("TestMode:Enabled");
            string staticCode = _configuration.GetValue<string>("TestMode:StaticCode");

            var code = testMode
                ? staticCode
                : new Random().Next(100000, 999999).ToString();

            var record = new Dogrulamakodlari
            {
                email = email,
                kod = code,
                olusturma_zamani = DateTime.Now,
                bitis_zamani = DateTime.Now.AddMinutes(10),
                kullanildi = false
            };

            _context.Dogrulamakodlari.Add(record);
            await _context.SaveChangesAsync();

            if (!testMode)
                await _mailService.SendEmailAsync(email, "Giriş Kodu", $"Giriş kodunuz: {code}");

            return Ok(new { message = testMode ? "Test modu: sabit kod geçerli." : "Kod e-postanıza gönderildi." });
        }

        [HttpPost("kod-dogrula")]
        public async Task<IActionResult> VerifyCode([FromBody] DogrulamaKoduDto dto)
        {
            bool testMode = _configuration.GetValue<bool>("TestMode:Enabled");
            string staticCode = _configuration.GetValue<string>("TestMode:StaticCode");


            // Test modunda sabit kod doğru ise direkt doğrula
            if (testMode && dto.Code == staticCode)
            {
                var kullanici = await _context.kullanici.FirstOrDefaultAsync(x => x.email == dto.Email);

                if (kullanici == null)
                    return BadRequest(new { success = false, message = "Bu e-posta adresiyle kayıtlı kullanıcı bulunamadı." });

                return Ok(new
                {
                    success = true,
                    message = "Test modu: doğrulama başarılı.",
                    user = new
                    {
                        id = kullanici.kullanici_id,
                        ad = kullanici.ad,
                        soyad = kullanici.soyad,
                        email = kullanici.email,
                        rol = kullanici.rol.ToString(),
                        token = "temp_token_" + kullanici.kullanici_id
                    }
                });
            }

            var email = dto.Email.Trim().ToLower();
            var code = dto.Code;

            var record = await _context.Dogrulamakodlari
                .Where(x => x.email == email && x.kod == code && !x.kullanildi)
                .OrderByDescending(x => x.olusturma_zamani)
                .FirstOrDefaultAsync();

            if (record == null)
                return BadRequest(new { success = false, message = "Kod geçersiz." });

            if (record.bitis_zamani < DateTime.Now)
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