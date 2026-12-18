using MediCare.Application.DTOs.Appointments;

namespace MediCare.Application.Abstractions;

public interface IAppointmentService
{
    Task<IReadOnlyList<AppointmentDto>> GetMyAppointmentsAsync(CancellationToken cancellationToken = default);

    Task<AppointmentDto> GetMyAppointmentAsync(int id, CancellationToken cancellationToken = default);

    Task<AppointmentDto> CreateAsync(CreateAppointmentRequest request, CancellationToken cancellationToken = default);

    Task<AppointmentDto> UpdateAsync(int id, UpdateAppointmentRequest request, CancellationToken cancellationToken = default);

    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
