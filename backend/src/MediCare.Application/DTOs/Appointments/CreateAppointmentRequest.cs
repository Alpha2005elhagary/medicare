using System.ComponentModel.DataAnnotations;

namespace MediCare.Application.DTOs.Appointments;

public sealed class CreateAppointmentRequest
{
    [Required(ErrorMessage = "Patient name is required.")]
    [StringLength(120, MinimumLength = 3, ErrorMessage = "Name must be at least 3 characters.")]
    public string PatientName { get; init; } = string.Empty;

    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Enter a valid email address.")]
    [StringLength(256)]
    public string Email { get; init; } = string.Empty;

    [Required(ErrorMessage = "Phone number is required.")]
    [RegularExpression(@"^[0-9+\-\s()]{7,18}$", ErrorMessage = "Enter a valid phone number (7–18 digits).")]
    public string Phone { get; init; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "Please select a valid doctor.")]
    public int DoctorId { get; init; }

    [Required(ErrorMessage = "Please choose a date.")]
    public DateOnly Date { get; init; }

    [Required(ErrorMessage = "Please choose a time slot.")]
    [StringLength(20)]
    public string Time { get; init; } = string.Empty;

    [StringLength(300, ErrorMessage = "Note must be 300 characters or less.")]
    public string? Note { get; init; }

    [StringLength(120, ErrorMessage = "Referred by must be 120 characters or less.")]
    public string? ReferredBy { get; init; }
}
