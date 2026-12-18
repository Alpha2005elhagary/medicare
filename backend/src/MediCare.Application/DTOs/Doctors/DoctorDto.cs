namespace MediCare.Application.DTOs.Doctors;

public sealed record DoctorDto(
    int Id,
    string Name,
    string Specialty,
    string Avatar,
    int Experience,
    decimal Rating,
    string Description,
    IReadOnlyList<string> WorkingDays,
    IReadOnlyList<string> Slots);
