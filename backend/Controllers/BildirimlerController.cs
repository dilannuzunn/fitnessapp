using FitnessApp.Data;
using FitnessApp.Models;
using FitnessApp.Dto;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FitnessApp.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BildirimlerController : ControllerBase
    {
        private readonly FitnessDbContext _context;

        public BildirimlerController(FitnessDbContext context)
        {
            _context = context;
        }

        // 🔔 Giriş yapan kullanıcının (üye / antrenör) bildirimleri
        [HttpGet]
        public async Task<IActionResult> GetBildirimlerim()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized(new { message = "Kullanıcı doğrulanamadı." });

            var bildirimler = await _context.BildirimKullanicilar
                .Include(bk => bk.Bildirim)
                .Where(bk => bk.kullanici_id == user.kullanici_id)
                .OrderByDescending(bk => bk.Bildirim.olusturulma_tarihi)
                .ThenByDescending(bk => bk.Bildirim.olusturulma_saati)
                .Take(10)
                .Select(bk => new BildirimDto
                {
                    bildirim_kullanici_id = bk.bildirim_kullanici_id,
                    baslik = bk.Bildirim.baslik,
                    mesaj = bk.Bildirim.mesaj,
                    olusturulma_tarihi = bk.Bildirim.olusturulma_tarihi,
                    olusturulma_saati = bk.Bildirim.olusturulma_saati,
                    okundu = bk.okundu,
                    okundugu_tarih = bk.okundugu_tarih
                })
                .ToListAsync();

            return Ok(bildirimler);
        }

        // ✅ Okundu yap
        [HttpPut("okundu/{bildirimKullaniciId}")]
        public async Task<IActionResult> BildirimOkunduYap(int bildirimKullaniciId)
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized();

            var bildirim = await _context.BildirimKullanicilar
                .FirstOrDefaultAsync(b =>
                    b.bildirim_kullanici_id == bildirimKullaniciId &&
                    b.kullanici_id == user.kullanici_id);

            if (bildirim == null)
                return NotFound(new { message = "Bildirim bulunamadı." });

            if (!bildirim.okundu)
            {
                bildirim.okundu = true;
                bildirim.okundugu_tarih = DateTime.Now;
                await _context.SaveChangesAsync();
            }

            return Ok(new { success = true });
        }

        // 🔢 Okunmamış sayısı
        [HttpGet("okunmamis-sayi")]
        public async Task<IActionResult> OkunmamisBildirimSayisi()
        {
            var user = HttpContext.Items["User"] as Kullanici;

            if (user == null)
                return Unauthorized();

            int sayi = await _context.BildirimKullanicilar
                .CountAsync(b =>
                    b.kullanici_id == user.kullanici_id &&
                    !b.okundu);

            return Ok(new { okunmamis = sayi });
        }
    }
}
