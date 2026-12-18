namespace MediCare.Application.Common.Interfaces;

/// <summary>Abstraction over the system clock so business rules can be tested.</summary>
public interface IDateTimeProvider
{
    DateTime UtcNow { get; }
}
