using System.Globalization;
using System.Security.Claims;
using MediCare.Application.Common.Exceptions;
using MediCare.Application.Common.Interfaces;
using MediCare.Infrastructure.Auth;

namespace MediCare.API.Services;

/// <summary>Reads the user id and email from the validated JWT of the current request.</summary>
public sealed class CurrentUserService : ICurrentUserService
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUserService(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public int UserId
    {
        get
        {
            var value = _httpContextAccessor.HttpContext?.User.FindFirstValue(JwtClaimTypes.Subject);
            if (!int.TryParse(value, NumberStyles.None, CultureInfo.InvariantCulture, out var userId))
            {
                throw new UnauthorizedException("Authentication is required.");
            }

            return userId;
        }
    }

    public string Email
        => _httpContextAccessor.HttpContext?.User.FindFirstValue(JwtClaimTypes.Email)
            ?? throw new UnauthorizedException("Authentication is required.");
}
