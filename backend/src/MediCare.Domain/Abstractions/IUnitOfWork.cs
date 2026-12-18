namespace MediCare.Domain.Abstractions;

/// <summary>
/// Groups the repositories of one business transaction and saves all pending changes at once.
/// </summary>
public interface IUnitOfWork
{
    IDoctorRepository Doctors { get; }

    IAppointmentRepository Appointments { get; }

    IUserRepository Users { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
