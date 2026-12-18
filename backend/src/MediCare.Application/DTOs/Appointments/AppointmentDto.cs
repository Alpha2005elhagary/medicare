namespace MediCare.Application.DTOs.Appointments;

public sealed record AppointmentDto(
    int Id,
    string UserId,
    string PatientName,
    string Email,
    string Phone,
    int DoctorId,
    string DoctorName,
    string Specialty,
    DateOnly Date,
    string Time,
    string Note,
    string ReferredBy,
    string Status,
    DateTime CreatedAt);
