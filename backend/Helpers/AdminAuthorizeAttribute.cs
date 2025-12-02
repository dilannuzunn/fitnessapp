using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using FitnessApp.Helpers;
using System;
using System.Threading.Tasks;

namespace FitnessApp.Helpers
{
    public class AdminAuthorizeAttribute : Attribute, IAsyncActionFilter
    {
        public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
        {
            var authHelper = context.HttpContext.RequestServices.GetService(typeof(AuthHelper)) as AuthHelper;

            if (authHelper == null)
            {
                context.Result = new StatusCodeResult(500); // Internal server error
                return;
            }

            if (!context.HttpContext.Request.Headers.TryGetValue("Authorization", out var tokenHeader))
            {
                context.Result = new UnauthorizedObjectResult(new { message = "Token eksik." });
                return;
            }

            var tokenString = tokenHeader.ToString().Replace("Bearer ", "").Trim();
            if (!Guid.TryParse(tokenString, out Guid token))
            {
                context.Result = new UnauthorizedObjectResult(new { message = "Geçersiz token." });
                return;
            }

            if (!await authHelper.IsAdminAsync(token))
            {
                context.Result = new UnauthorizedObjectResult(new { message = "Sadece adminler erişebilir." });
                return;
            }

            // Eğer adminse, action çalışmaya devam etsin
            await next();
        }
    }
}
