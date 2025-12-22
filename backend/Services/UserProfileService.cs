using FitnessApp.Data;
using FitnessApp.Dto;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;
using Microsoft.EntityFrameworkCore;
using FitnessApp.Services;

public class UserProfileService : IUserProfileService
{
    private readonly FitnessDbContext _context;

    public UserProfileService(FitnessDbContext context)
    {
        _context = context;
    }

    private int? CalculateAge(DateTime? dogum)
    {
        if (dogum == null) return null;

        var today = DateTime.Today;
        int age = today.Year - dogum.Value.Year;

        if (dogum.Value.Date > today.AddYears(-age))
            age--;

        return age;
    }

    public async Task<object?> GetUserProfileAsync(Kullanici user)
    {
        int? yas = CalculateAge(user.dogum_tarihi);
        if (user.rol == rol_tipi.uye)
        {
            // Son ölçüm
            var sonOlcum = await _context.Olcumler
                .Where(x => x.KullaniciId == user.kullanici_id)
                .OrderByDescending(x => x.Tarih)
                .FirstOrDefaultAsync();

            decimal? boy = sonOlcum?.Boy;
            decimal? kilo = sonOlcum?.Kilo;

            var aktifAbonelik = await _context.Abonelikler
                .Include(x => x.Paket)
                .Where(x => x.KullaniciId == user.kullanici_id &&
                            x.durum == abonelik_durum_enum.aktif)
                .OrderByDescending(x => x.BitisTarihi)
                .FirstOrDefaultAsync();

            return new UyeAnasayfaDto
            {
                Ad = user.ad,
                Soyad = user.soyad,
                Yas = yas,
                Boy = boy,
                Kilo = kilo,
                Fotograf = user.Fotograf,
                PaketAdi = aktifAbonelik?.Paket?.paket_adi
            };
        }

        if (user.rol == rol_tipi.antrenor)
        {
            var ant = await _context.AntrenorBilgiler
                .Include(a => a.AntrenorUzmanliklar)
                    .ThenInclude(au => au.Uzmanlik)
                .FirstOrDefaultAsync(x => x.antrenor_id == user.kullanici_id);

            return new AntrenorAnasayfaDto
            {
                Ad = user.ad,
                Soyad = user.soyad,
                Fotograf = user.Fotograf,

                Uzmanliklar = ant?.AntrenorUzmanliklar != null
                    ? ant.AntrenorUzmanliklar
                        .Where(x => x.Uzmanlik != null)
                        .Select(x => x.Uzmanlik.Adi)
                        .ToList()
                    : new List<string>()
            };
        }


        return null;
    }
    
}
