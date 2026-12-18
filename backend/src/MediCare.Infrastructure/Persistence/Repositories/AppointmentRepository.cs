using MediCare.Domain.Abstractions;
using MediCare.Domain.Entities;
using MediCare.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace MediCare.Infrastructure.Persistence.Repositories;

internal sealed class AppointmentRepository : Repository<Appointment>, IAppointmentRepository
{
    public AppointmentRepository(MediCareDbContext context)
        : base(context)
    {
    }

    public async Task<IReadOnlyList<Appointment>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
        => await Set.AsNoTracking()
            .Include(appointment => appointment.Doctor)
            .Where(appointment => appointment.UserId == userId)
            .OrderBy(appointment => appointment.Date)
            .ThenBy(appointment => appointment.Id)
            .ToListAsync(cancellationToken);

    public async Task<Appointment?> GetForUserAsync(int id, int userId, CancellationToken cancellationToken = default)
        => await Set.Include(appointment => appointment.Doctor)
            .FirstOrDefaultAsync(
                appointment => appointment.Id == id && appointment.UserId == userId,
                cancellationToken);

    public async Task<bool> IsSlotTakenAsync(
        int doctorId,
        DateOnly date,
        string time,
        int? excludedAppointmentId = null,
        CancellationToken cancellationToken = default)
        => await Set.AnyAsync(
            appointment =>
                appointment.DoctorId == doctorId
                && appointment.Date == date
                && appointment.Time == time
                && appointment.Status == AppointmentStatus.Confirmed
                && (excludedAppointmentId == null || appointment.Id != excludedAppointmentId),
            cancellationToken);
}
