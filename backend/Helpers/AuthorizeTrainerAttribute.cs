using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using System.Security.Claims;

namespace FitnessApp.Helpers
{
    public class AuthorizeTrainerAttribute : Attribute, IAuthorizationFilter
    {
        public void OnAuthorization(AuthorizationFilterContext context)
        {
            var user = context.HttpContext.User;

            // Kullanıcı login değilse (token yoksa)
            if (user?.Identity == null || !user.Identity.IsAuthenticated)
            {
                context.Result = new UnauthorizedObjectResult(new
                {
                    success = false,
                    message = "Bu işlem için geçerli bir token gereklidir."
                });
                return;
            }

            // JWT içindeki Role claim'ini al
            var role = user.FindFirst(ClaimTypes.Role)?.Value;

            // Role yoksa veya "antrenor" değilse
            if (string.IsNullOrEmpty(role) ||
                !role.Equals("antrenor", StringComparison.OrdinalIgnoreCase))
            {
                context.Result = new UnauthorizedObjectResult(new
                {
                    success = false,
                    message = "Bu işlem sadece antrenörlere özeldir."
                });
                return;
            }
        }
    }
}
