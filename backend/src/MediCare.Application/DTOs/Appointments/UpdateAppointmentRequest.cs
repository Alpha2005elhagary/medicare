using System.ComponentModel.DataAnnotations;

namespace MediCare.Application.DTOs.Appointments;

public sealed class UpdateAppointmentRequest
{
    [Required(ErrorMessage = "Please choose a date.")]
    public DateOnly Date { get; init; }

    [Required(ErrorMessage = "Please choose a time slot.")]
    [StringLength(20)]
    public string Time { get; init; } = string.Empty;

    [StringLength(300, ErrorMessage = "Note must be 300 characters or less.")]
    public string? Note { get; init; }
}
