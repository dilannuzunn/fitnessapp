using FitnessApp.Data;
using static FitnessApp.Enums.Enums;

public class HangfireService
{
    private readonly FitnessDbContext _context;

    public HangfireService(FitnessDbContext context)
    {
        _context = context;
    }

    public async Task UpdateTrainerStatusBasedOnLeaveAsync()
    {
        var bugun = DateTime.Today;

        // 1. Bugün aktif izni olan antrenörlerin ID listesini al
        var aktifIzinliIds = await _context.AntrenorIzin
            .Where(i => bugun >= i.BaslangicTarihi.Date && bugun <= i.BitisTarihi.Date)
            .Select(i => i.AntrenorId)
            .Distinct()
            .ToListAsync();

        // 2. İzni olan ama durumu hala 'calisiyor' görünenleri 'izinli' yap
        var izinliOlacaklar = await _context.AntrenorBilgiler
            .Where(a => aktifIzinliIds.Contains(a.antrenor_id) && a.izin_durumu == izin_durumu_enum.calisiyor)
            .ToListAsync();

        foreach (var antrenor in izinliOlacaklar)
        {
            antrenor.izin_durumu = izin_durumu_enum.izinli;
        }

        // 3. Durumu 'izinli' olup bugün aktif bir izni bulunmayanları 'calisiyor' yap
        var calisacaklar = await _context.AntrenorBilgiler
            .Where(a => a.izin_durumu == izin_durumu_enum.izinli && !aktifIzinliIds.Contains(a.antrenor_id))
            .ToListAsync();

        foreach (var antrenor in calisacaklar)
        {
            antrenor.izin_durumu = izin_durumu_enum.calisiyor;
        }

        await _context.SaveChangesAsync();
    }

}