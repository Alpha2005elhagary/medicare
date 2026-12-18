namespace MediCare.Application.DTOs.Auth;

public sealed record AuthResponse(string Token, DateTime ExpiresAtUtc, UserDto User);
