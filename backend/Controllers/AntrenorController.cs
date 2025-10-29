using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Helpers;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

[ApiController]
[Route("api/[controller]")]
public class AntrenorController : ControllerBase
{
    private readonly FitnessDbContext _context;
    private readonly AuthHelper _authHelper;
    public AntrenorController(FitnessDbContext context, AuthHelper authHelper)
    {
        _context = context;
        _authHelper = authHelper;
    }

    // GET: Tüm antrenörler
    [HttpGet]
    public async Task<ActionResult<List<AntrenorDto>>> GetAllAntrenorler()
    {
        var query = _context.kullanici
            .Include(k => k.antrenorbilgi)
            .Where(k => k.rol == rol_tipi.antrenor);

        var antrenorler = await query
            .Select(k => new AntrenorDto
            {
                Id = k.kullanici_id,
                Ad = k.ad,
                Soyad = k.soyad,
                Email = k.email,
                Telefon = k.telefon,
                Rol = k.rol,
                Cinsiyet = k.cinsiyet,
                DogumTarihi = k.dogum_tarihi,
                AntrenorBilgi = k.antrenorbilgi == null ? null : new AntrenorBilgiDto
                {
                    Uzmanlik = k.antrenorbilgi.uzmanlik,
                    SaatlikUcret = k.antrenorbilgi.saatlik_ucret,
                    Fotograf = k.antrenorbilgi.fotograf
                }
            }).ToListAsync();

        return Ok(antrenorler);
    }

    // GET: ID ile detay
    [HttpGet("{id}")]
    public async Task<ActionResult<AntrenorDto>> GetAntrenorById(int id)
    {
        var k = await _context.kullanici
            .Include(k => k.antrenorbilgi)
            .Where(k => k.kullanici_id == id && k.rol== rol_tipi.antrenor)
            .Select(k => new AntrenorDto
            {
                Id = k.kullanici_id,
                Ad = k.ad,
                Soyad = k.soyad,
                Email = k.email,
                Telefon = k.telefon,
                Rol = k.rol,
                DogumTarihi = k.dogum_tarihi,
                AntrenorBilgi = k.antrenorbilgi == null ? null : new AntrenorBilgiDto
                {
                    Uzmanlik = k.antrenorbilgi.uzmanlik,
                    SaatlikUcret = k.antrenorbilgi.saatlik_ucret,
                    Fotograf = k.antrenorbilgi.fotograf
                }
            })
            .FirstOrDefaultAsync();

        if (k == null) return NotFound();
        return Ok(k);
    }

    // POST: Yeni antrenör
    [HttpPost]
    public async Task<ActionResult> CreateKullanici(
        [FromBody] AntrenorDto dto,
        [FromHeader(Name = "Authorization")] string token) // Header’dan token al
    {
        // Token GUID formatında mı kontrol et
        if (!Guid.TryParse(token, out Guid tokenGuid))
            return BadRequest("Token formatı geçersiz.");

        // Admin kontrolü
        if (!await _authHelper.IsAdminAsync(tokenGuid))
            return Unauthorized("Bu işlemi yapmaya yetkiniz yok.");

        // Kullanıcı oluştur
        var kullanici = new Kullanici
        {
            ad = dto.Ad,
            soyad = dto.Soyad,
            email = dto.Email,
            telefon = dto.Telefon,
            rol = rol_tipi.antrenor,
            cinsiyet = dto.Cinsiyet,
            dogum_tarihi = dto.DogumTarihi?.ToUniversalTime(),
            kayit_tarihi = DateTime.UtcNow,
            token = Guid.NewGuid(), 
        };

        _context.kullanici.Add(kullanici);
        await _context.SaveChangesAsync();

        // Eğer antrenör bilgisi varsa ekle
        if (dto.AntrenorBilgi != null)
        {
            var antrenorBilgi = new AntrenorBilgi
            {
                antrenor_id = kullanici.kullanici_id,
                uzmanlik = dto.AntrenorBilgi.Uzmanlik,
                saatlik_ucret = dto.AntrenorBilgi.SaatlikUcret,
                fotograf = dto.AntrenorBilgi.Fotograf
            };

            _context.AntrenorBilgiler.Add(antrenorBilgi);
            await _context.SaveChangesAsync();
        }

        return Ok(new { kullanici.kullanici_id, kullanici.myqr });
    }



    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteAntrenor(int id)
    {
        // Önce kullanıcıyı getir, rolü Antrenor olmalı
        var kullanici = await _context.kullanici
            .Include(k => k.antrenorbilgi)
            .FirstOrDefaultAsync(k => k.kullanici_id == id && k.rol == rol_tipi.antrenor);

        if (kullanici == null)
            return NotFound(new { message = "Antrenor bulunamadı." });

        // Eğer antrenor bilgisi varsa sil
        if (kullanici.antrenorbilgi != null)
        {
            _context.AntrenorBilgiler.Remove(kullanici.antrenorbilgi);
        }

        // Kullanıcıyı sil
        _context.kullanici.Remove(kullanici);

        await _context.SaveChangesAsync();

        return Ok(new { message = "Antrenor başarıyla silindi." });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateAntrenor(int id, AntrenorDto dto)
    {
        var kullanici = await _context.kullanici
            .Include(k => k.antrenorbilgi)
            .FirstOrDefaultAsync(k => k.kullanici_id == id && k.rol == rol_tipi.antrenor);

        if (kullanici == null)
            return NotFound(new { message = "Antrenör bulunamadı." });

        
        kullanici.ad = dto.Ad ?? kullanici.ad;
        kullanici.soyad = dto.Soyad ?? kullanici.soyad;
        kullanici.email = dto.Email ?? kullanici.email;
        kullanici.telefon = dto.Telefon ?? kullanici.telefon;
        kullanici.dogum_tarihi = dto.DogumTarihi ?? kullanici.dogum_tarihi;

        // Eğer antrenör bilgisi varsa güncelle
        if (dto.AntrenorBilgi != null)
        {
            if (kullanici.antrenorbilgi == null)
            {
                // Eğer yoksa yeni oluştur
                kullanici.antrenorbilgi = new AntrenorBilgi
                {
                    antrenor_id = kullanici.kullanici_id,
                    uzmanlik = dto.AntrenorBilgi.Uzmanlik,
                    saatlik_ucret = dto.AntrenorBilgi.SaatlikUcret,
                    fotograf = dto.AntrenorBilgi.Fotograf
                };
                _context.AntrenorBilgiler.Add(kullanici.antrenorbilgi);
            }
            else
            {

                kullanici.antrenorbilgi.uzmanlik = dto.AntrenorBilgi.Uzmanlik ?? kullanici.antrenorbilgi.uzmanlik;
                kullanici.antrenorbilgi.saatlik_ucret = dto.AntrenorBilgi.SaatlikUcret ?? kullanici.antrenorbilgi.saatlik_ucret;
                kullanici.antrenorbilgi.fotograf = dto.AntrenorBilgi.Fotograf ?? kullanici.antrenorbilgi.fotograf;
            }
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = "Antrenör bilgileri başarıyla güncellendi." });
    }
}
    
    
