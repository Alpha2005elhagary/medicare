namespace MediCare.Domain.Exceptions;

/// <summary>
/// Raised when a business rule of the domain is violated.
/// The API translates it to HTTP 400 with the message.
/// </summary>
public sealed class DomainException : Exception
{
    public DomainException(string message)
        : base(message)
    {
    }
}
