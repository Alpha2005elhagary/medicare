namespace MediCare.Application.Common.Exceptions;

/// <summary>Raised when a request conflicts with existing data. The API translates it to HTTP 409.</summary>
public sealed class ConflictException : Exception
{
    public ConflictException(string message)
        : base(message)
    {
    }
}
