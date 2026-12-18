using MediCare.Application.Abstractions;
using MediCare.Application.Common.Exceptions;
using MediCare.Application.Common.Interfaces;
using MediCare.Application.DTOs.Appointments;
using MediCare.Application.Mapping;
using MediCare.Domain.Abstractions;
using MediCare.Domain.Entities;
using MediCare.Domain.Exceptions;

namespace MediCare.Application.Services;

internal sealed class AppointmentService : IAppointmentService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUser;
    private readonly IDateTimeProvider _clock;

    public AppointmentService(
        IUnitOfWork unitOfWork,
        ICurrentUserService currentUser,
        IDateTimeProvider clock)
    {
        _unitOfWork = unitOfWork;
        _currentUser = currentUser;
        _clock = clock;
    }

    public async Task<IReadOnlyList<AppointmentDto>> GetMyAppointmentsAsync(CancellationToken cancellationToken = default)
    {
        var appointments = await _unitOfWork.Appointments.GetByUserIdAsync(_currentUser.UserId, cancellationToken);
        return appointments
            .Select(appointment => AppointmentMappings.ToDto(appointment, _currentUser.Email))
            .ToList();
    }

    public async Task<AppointmentDto> GetMyAppointmentAsync(int id, CancellationToken cancellationToken = default)
    {
        var appointment = await FindOwnedAppointmentAsync(id, cancellationToken);
        return AppointmentMappings.ToDto(appointment, _currentUser.Email);
    }

    public async Task<AppointmentDto> CreateAsync(CreateAppointmentRequest request, CancellationToken cancellationToken = default)
    {
        var doctor = await _unitOfWork.Doctors.GetByIdAsync(request.DoctorId, cancellationToken)
            ?? throw new NotFoundException("Please select a valid doctor.");

        var slot = await ValidateScheduleAsync(doctor, request.Date, request.Time, excludedAppointmentId: null, cancellationToken);

        var appointment = new Appointment(
            _currentUser.UserId,
            doctor.Id,
            request.PatientName,
            request.Email,
            request.Phone,
            request.Date,
            slot,
            request.Note,
            request.ReferredBy,
            _clock.UtcNow);

        await _unitOfWork.Appointments.AddAsync(appointment, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return AppointmentMappings.ToDto(appointment, _currentUser.Email, doctor);
    }

    public async Task<AppointmentDto> UpdateAsync(int id, UpdateAppointmentRequest request, CancellationToken cancellationToken = default)
    {
        var appointment = await FindOwnedAppointmentAsync(id, cancellationToken);
        var doctor = appointment.Doctor!;

        var slot = await ValidateScheduleAsync(doctor, request.Date, request.Time, appointment.Id, cancellationToken);

        appointment.Reschedule(request.Date, slot, request.Note);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return AppointmentMappings.ToDto(appointment, _currentUser.Email, doctor);
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var appointment = await FindOwnedAppointmentAsync(id, cancellationToken);

        _unitOfWork.Appointments.Remove(appointment);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private async Task<Appointment> FindOwnedAppointmentAsync(int id, CancellationToken cancellationToken)
    {
        return await _unitOfWork.Appointments.GetForUserAsync(id, _currentUser.UserId, cancellationToken)
            ?? throw new NotFoundException("Appointment was not found.");
    }

    /// <summary>
    /// Applies the booking rules shared by create and reschedule:
    /// date is today or later, the doctor works that day, the slot belongs to the doctor, and the slot is free.
    /// Returns the doctor's canonical slot label.
    /// </summary>
    private async Task<string> ValidateScheduleAsync(
        Doctor doctor,
        DateOnly date,
        string time,
        int? excludedAppointmentId,
        CancellationToken cancellationToken)
    {
        var today = DateOnly.FromDateTime(_clock.UtcNow);
        if (date < today)
        {
            throw new DomainException("Please choose today or a future date.");
        }

        if (!doctor.WorksOn(date.DayOfWeek))
        {
            throw new DomainException(
                $"{doctor.Name} is not available on {date.DayOfWeek}. Working days: {string.Join(", ", doctor.WorkingDays)}.");
        }

        var slot = doctor.FindSlot(time)
            ?? throw new DomainException("Please choose one of the doctor's available time slots.");

        var slotTaken = await _unitOfWork.Appointments.IsSlotTakenAsync(
            doctor.Id,
            date,
            slot,
            excludedAppointmentId,
            cancellationToken);

        if (slotTaken)
        {
            throw new ConflictException("This time slot is already booked. Please choose another time.");
        }

        return slot;
    }
}
