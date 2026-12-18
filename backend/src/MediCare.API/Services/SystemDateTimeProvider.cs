using MediCare.Application.Common.Interfaces;

namespace MediCare.API.Services;

public sealed class SystemDateTimeProvider : IDateTimeProvider
{
    public DateTime UtcNow => DateTime.UtcNow;
}
