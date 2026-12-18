using MediCare.Application.DTOs.Auth;

namespace MediCare.Application.Abstractions;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default);

    Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);

    Task<AuthResponse> DemoLoginAsync(CancellationToken cancellationToken = default);

    Task<UserDto> GetProfileAsync(CancellationToken cancellationToken = default);
}
