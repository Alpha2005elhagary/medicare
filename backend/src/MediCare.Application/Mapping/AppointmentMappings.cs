using MediCare.Application.DTOs.Appointments;
using MediCare.Domain.Entities;
using MediCare.Domain.Enums;

namespace MediCare.Application.Mapping;

public static class AppointmentMappings
{
    /// <summary>
    /// Maps an appointment to its API shape. Pass the doctor when the appointment was just created
    /// and the navigation property is not loaded yet.
    /// </summary>
    public static AppointmentDto ToDto(Appointment appointment, string userId, Doctor? doctor = null)
    {
        ArgumentNullException.ThrowIfNull(appointment);

        var doctorEntity = doctor ?? appointment.Doctor
            ?? throw new InvalidOperationException("Load the doctor before mapping the appointment.");

        return new AppointmentDto(
            appointment.Id,
            userId,
            appointment.PatientName,
            appointment.Email,
            appointment.Phone,
            doctorEntity.Id,
            doctorEntity.Name,
            doctorEntity.Specialty,
            appointment.Date,
            appointment.Time,
            appointment.Note,
            appointment.ReferredBy,
            ToStatusLabel(appointment.Status),
            DateTime.SpecifyKind(appointment.CreatedAtUtc, DateTimeKind.Utc));
    }

    private static string ToStatusLabel(AppointmentStatus status) => status switch
    {
        AppointmentStatus.Confirmed => "confirmed",
        AppointmentStatus.Cancelled => "cancelled",
        _ => status.ToString().ToLowerInvariant(),
    };
}
