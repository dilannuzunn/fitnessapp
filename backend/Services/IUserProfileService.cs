using FitnessApp.Models;

namespace FitnessApp.Services
{
public interface IUserProfileService
{
    Task<object?> GetUserProfileAsync(Kullanici user);
}

}