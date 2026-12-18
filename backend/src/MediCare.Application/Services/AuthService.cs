using System.Globalization;
using MediCare.Application.Abstractions;
using MediCare.Application.Common;
using MediCare.Application.Common.Exceptions;
using MediCare.Application.Common.Interfaces;
using MediCare.Application.DTOs.Auth;
using MediCare.Domain.Abstractions;
using MediCare.Domain.Entities;

namespace MediCare.Application.Services;

internal sealed class AuthService : IAuthService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenService _jwtTokenService;
    private readonly IDateTimeProvider _clock;
    private readonly ICurrentUserService _currentUser;

    public AuthService(
        IUnitOfWork unitOfWork,
        IPasswordHasher passwordHasher,
        IJwtTokenService jwtTokenService,
        IDateTimeProvider clock,
        ICurrentUserService currentUser)
    {
        _unitOfWork = unitOfWork;
        _passwordHasher = passwordHasher;
        _jwtTokenService = jwtTokenService;
        _clock = clock;
        _currentUser = currentUser;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
    {
        var email = User.NormalizeEmail(request.Email);

        if (await _unitOfWork.Users.EmailExistsAsync(email, cancellationToken))
        {
            throw new ConflictException("An account with this email already exists.");
        }

        var passwordHash = _passwordHasher.Hash(request.Password);
        var user = new User(request.FullName, email, passwordHash, _clock.UtcNow);

        await _unitOfWork.Users.AddAsync(user, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return CreateAuthResponse(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _unitOfWork.Users.GetByEmailAsync(User.NormalizeEmail(request.Email), cancellationToken);

        if (user is null || !_passwordHasher.Verify(request.Password, user.PasswordHash))
        {
            throw new UnauthorizedException("Invalid email or password.");
        }

        return CreateAuthResponse(user);
    }

    public async Task<AuthResponse> DemoLoginAsync(CancellationToken cancellationToken = default)
    {
        var demoUser = await _unitOfWork.Users.GetByEmailAsync(DemoAccount.Email, cancellationToken)
            ?? throw new NotFoundException("The demo account is not available.");

        return CreateAuthResponse(demoUser);
    }

    public async Task<UserDto> GetProfileAsync(CancellationToken cancellationToken = default)
    {
        var user = await _unitOfWork.Users.GetByIdAsync(_currentUser.UserId, cancellationToken)
            ?? throw new NotFoundException("Account was not found.");

        return ToUserDto(user);
    }

    private AuthResponse CreateAuthResponse(User user)
    {
        var token = _jwtTokenService.GenerateToken(user);
        return new AuthResponse(token.Value, token.ExpiresAtUtc, ToUserDto(user));
    }

    private static UserDto ToUserDto(User user)
        => new(user.Id.ToString(CultureInfo.InvariantCulture), user.FullName, user.Email);
}
