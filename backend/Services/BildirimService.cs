using FitnessApp.Data;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;

namespace FitnessApp.Services
{
    public class BildirimService
    {
        private readonly FitnessDbContext _context;

        public BildirimService(FitnessDbContext context)
        {
            _context = context;
        }

        // Doğum günü bildirimi
        public async Task SendBirthdayNotifications()
        {
            await _context.Database.ExecuteSqlRawAsync("SELECT fn_dogum_gunu_bildirimi();");
        }

        // Özel dersler için 12 saat önceden hatırlatma
        public async Task SendPrivateLessonReminders()
        {
            await _context.Database.ExecuteSqlRawAsync("SELECT fn_ozel_ders_12saat_hatirlatma();");
        }
        public async Task SendNewSubscriptionWelcome()
{
    await _context.Database.ExecuteSqlRawAsync("SELECT fn_yeni_abonelik_bildirimi();");
}
public async Task SendSubscriptionExpiryReminders()
{
    // PostgreSQL fonksiyonunu çalıştırır
    await _context.Database.ExecuteSqlRawAsync("SELECT fn_abonelik_bitis_15gun_hatirlatma();");
}
        // Grup dersler için 12 saat önceden hatırlatma
        public async Task SendGroupLessonReminders()
        {
            await _context.Database.ExecuteSqlRawAsync("SELECT fn_grup_ders_12saat_hatirlatma();");
        }
    }
}
