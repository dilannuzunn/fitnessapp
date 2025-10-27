using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using static FitnessApp.Enums.Enums;

[ApiController]
[Route("api/[controller]")]
public class AntrenorController : ControllerBase
{
    private readonly FitnessDbContext _context;

    public AntrenorController(FitnessDbContext context)
    {
        _context = context;
    }

    // GET: Tüm antrenörler
    [HttpGet]
    public async Task<ActionResult<List<KullaniciDto>>> GetAllAntrenorler()
    {
        var query = _context.kullanici
            .Include(k => k.antrenorbilgi)
            .Where(k => k.rol.ToString() == rol_tipi.antrenor.ToString());

        // Debug: PostgreSQL'e gönderilen SQL'i gör
        Console.WriteLine(query.ToQueryString());

        var antrenorler = await query
            .Select(k => new KullaniciDto
            {
                Id = k.kullanici_id,
                Ad = k.ad,
                Soyad = k.soyad,
                Email = k.email,
                Telefon = k.telefon,
                Rol = k.rol.ToString(),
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
    public async Task<ActionResult<KullaniciDto>> GetAntrenorById(int id)
    {
        var k = await _context.kullanici
            .Include(k => k.antrenorbilgi)
            .Where(k => k.kullanici_id == id && k.rol.ToString() == rol_tipi.antrenor.ToString())
            .Select(k => new KullaniciDto
            {
                Id = k.kullanici_id,
                Ad = k.ad,
                Soyad = k.soyad,
                Email = k.email,
                Telefon = k.telefon,
                Rol = k.rol.ToString(),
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
    public async Task<ActionResult> CreateKullanici(KullaniciDto dto)
    {
        var rolString = string.IsNullOrEmpty(dto.Rol) ? "antrenor" : dto.Rol;

        var kullanici = new Kullanici
        {
            ad = dto.Ad,
            soyad = dto.Soyad,
            email = dto.Email,
            telefon = dto.Telefon,
            rol = rol_tipi.antrenor,
            cinsiyet = dto.Cinsiyet,
            dogum_tarihi = dto.DogumTarihi?.ToUniversalTime(),
            kayit_tarihi = DateTime.UtcNow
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

        return Ok(new { kullanici.kullanici_id });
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
    public async Task<ActionResult> UpdateAntrenor(int id, KullaniciDto dto)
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
    
    
