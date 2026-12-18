using MediCare.Domain.Entities;

namespace MediCare.Domain.Abstractions;

public interface IAppointmentRepository : IRepository<Appointment>
{
    /// <summary>Returns all appointments of one user, with the doctor loaded, ordered by date and time.</summary>
    Task<IReadOnlyList<Appointment>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    /// <summary>Returns one appointment of one user, with the doctor loaded and tracking enabled for updates.</summary>
    Task<Appointment?> GetForUserAsync(int id, int userId, CancellationToken cancellationToken = default);

    /// <summary>Checks whether another confirmed appointment already uses this doctor, date, and time slot.</summary>
    Task<bool> IsSlotTakenAsync(
        int doctorId,
        DateOnly date,
        string time,
        int? excludedAppointmentId = null,
        CancellationToken cancellationToken = default);
}
