namespace MediCare.Application.Common.Exceptions;

/// <summary>Raised when a requested resource does not exist. The API translates it to HTTP 404.</summary>
public sealed class NotFoundException : Exception
{
    public NotFoundException(string message)
        : base(message)
    {
    }
}
