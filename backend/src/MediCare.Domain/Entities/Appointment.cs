using MediCare.Domain.Common;
using MediCare.Domain.Enums;
using MediCare.Domain.Exceptions;

namespace MediCare.Domain.Entities;

/// <summary>
/// A booking that a patient makes with a doctor on a date and time slot.
/// </summary>
public class Appointment : BaseEntity
{
    // Required by EF Core.
    private Appointment()
    {
    }

    public Appointment(
        int userId,
        int doctorId,
        string patientName,
        string email,
        string phone,
        DateOnly date,
        string time,
        string? note,
        string? referredBy,
        DateTime createdAtUtc)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(userId);
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(doctorId);
        ArgumentException.ThrowIfNullOrWhiteSpace(patientName);
        ArgumentException.ThrowIfNullOrWhiteSpace(email);
        ArgumentException.ThrowIfNullOrWhiteSpace(phone);
        ArgumentException.ThrowIfNullOrWhiteSpace(time);

        UserId = userId;
        DoctorId = doctorId;
        PatientName = patientName.Trim();
        Email = email.Trim().ToLowerInvariant();
        Phone = phone.Trim();
        Date = date;
        Time = time.Trim();
        Note = note?.Trim() ?? string.Empty;
        ReferredBy = referredBy?.Trim() ?? string.Empty;
        Status = AppointmentStatus.Confirmed;
        CreatedAtUtc = createdAtUtc;
    }

    public int UserId { get; private set; }

    public User? User { get; private set; }

    public int DoctorId { get; private set; }

    public Doctor? Doctor { get; private set; }

    public string PatientName { get; private set; } = string.Empty;

    public string Email { get; private set; } = string.Empty;

    public string Phone { get; private set; } = string.Empty;

    public DateOnly Date { get; private set; }

    public string Time { get; private set; } = string.Empty;

    public string Note { get; private set; } = string.Empty;

    public string ReferredBy { get; private set; } = string.Empty;

    public AppointmentStatus Status { get; private set; }

    public DateTime CreatedAtUtc { get; private set; }

    /// <summary>Moves the appointment to a new date and time slot. A null note keeps the current note.</summary>
    public void Reschedule(DateOnly date, string time, string? note = null)
    {
        if (Status == AppointmentStatus.Cancelled)
        {
            throw new DomainException("Cancelled appointments cannot be rescheduled.");
        }

        ArgumentException.ThrowIfNullOrWhiteSpace(time);

        Date = date;
        Time = time.Trim();

        if (note is not null)
        {
            Note = note.Trim();
        }
    }

    public void Cancel() => Status = AppointmentStatus.Cancelled;
}
