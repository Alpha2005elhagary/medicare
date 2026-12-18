namespace MediCare.Application.Common.Exceptions;

/// <summary>Raised when the caller is not authenticated. The API translates it to HTTP 401.</summary>
public sealed class UnauthorizedException : Exception
{
    public UnauthorizedException(string message)
        : base(message)
    {
    }
}
