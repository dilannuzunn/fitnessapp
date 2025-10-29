using FitnessApp.Data;
using Microsoft.EntityFrameworkCore;

namespace FitnessApp.Helpers
{
    public class AuthHelper
    {
        private readonly FitnessDbContext _context;

        public AuthHelper(FitnessDbContext context)
        {
            _context = context;
        }

        public async Task<bool> IsAdminAsync(Guid token)
        {
            var user = await _context.kullanici
                .FirstOrDefaultAsync(k => k.token == token);

            return user != null && user.rol == Enums.Enums.rol_tipi.admin;
        }
        public async Task<bool> IsAntrenorAsync(Guid token)
        {
            var user = await _context.kullanici
                .FirstOrDefaultAsync(k => k.token == token);

            return user != null && user.rol == Enums.Enums.rol_tipi.antrenor;
        }

        public async Task<Models.Kullanici?> GetUserByTokenAsync(Guid token)
        {
            return await _context.kullanici.FirstOrDefaultAsync(k => k.token == token);
        }
    }
}
