using MediCare.Application.Common;
using MediCare.Application.Common.Interfaces;
using MediCare.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace MediCare.Infrastructure.Persistence;

public interface IDatabaseInitializer
{
    /// <summary>Applies pending migrations and seeds the doctors and the demo account.</summary>
    Task InitializeAsync(CancellationToken cancellationToken = default);
}

internal sealed class DatabaseInitializer : IDatabaseInitializer
{
    private readonly MediCareDbContext _context;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IDateTimeProvider _clock;

    public DatabaseInitializer(
        MediCareDbContext context,
        IPasswordHasher passwordHasher,
        IDateTimeProvider clock)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _clock = clock;
    }

    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        await _context.Database.MigrateAsync(cancellationToken);
        await SeedDoctorsAsync(cancellationToken);
        await SeedDemoAccountAsync(cancellationToken);
    }

    private async Task SeedDoctorsAsync(CancellationToken cancellationToken)
    {
        if (await _context.Doctors.AnyAsync(cancellationToken))
        {
            return;
        }

        _context.Doctors.AddRange(DoctorSeedData.CreateDoctors());
        await _context.SaveChangesAsync(cancellationToken);
    }

    private async Task SeedDemoAccountAsync(CancellationToken cancellationToken)
    {
        var demoUser = await _context.Users
            .FirstOrDefaultAsync(user => user.Email == DemoAccount.Email, cancellationToken);

        if (demoUser is null)
        {
            demoUser = new User(
                DemoAccount.FullName,
                DemoAccount.Email,
                _passwordHasher.Hash(DemoAccount.Password),
                _clock.UtcNow);

            _context.Users.Add(demoUser);
            await _context.SaveChangesAsync(cancellationToken);
        }

        if (await _context.Appointments.AnyAsync(appointment => appointment.UserId == demoUser.Id, cancellationToken))
        {
            return;
        }

        var doctorsById = await _context.Doctors.ToDictionaryAsync(doctor => doctor.Id, cancellationToken);
        var today = DateOnly.FromDateTime(_clock.UtcNow);

        _context.Appointments.AddRange(CreateDemoAppointments(demoUser.Id, doctorsById, today, _clock.UtcNow));
        await _context.SaveChangesAsync(cancellationToken);
    }

    private static IEnumerable<Appointment> CreateDemoAppointments(
        int userId,
        IReadOnlyDictionary<int, Doctor> doctorsById,
        DateOnly today,
        DateTime now)
    {
        // Four upcoming visits and one past visit, relative to the current date.
        var samples = new[]
        {
            new DemoAppointmentSample(3, 4, "09:30 AM", "Alex Morgan", "alex.morgan@example.com", "+20 100 123 4567",
                "Routine checkup for my daughter.", 3),
            new DemoAppointmentSample(1, 9, "11:00 AM", "Alex Morgan", "alex.morgan@example.com", "+20 100 123 4567",
                "Follow-up visit and blood pressure check.", 2),
            new DemoAppointmentSample(6, 1, "11:30 AM", "Jordan Lee", "jordan.lee@example.com", "+20 100 222 3344",
                "Annual checkup and blood test review.", 1),
            new DemoAppointmentSample(7, -8, "12:00 PM", "Maya Ali", "maya.ali@example.com", "+20 100 333 4455",
                "Eye strain from long screen hours.", 4),
            new DemoAppointmentSample(11, 12, "01:00 PM", "Omar Tarek", "omar.tarek@example.com", "+20 100 444 5566",
                "First consultation for stress and sleep.", 0),
        };

        foreach (var sample in samples)
        {
            if (!doctorsById.TryGetValue(sample.DoctorId, out var doctor))
            {
                continue;
            }

            var date = sample.DayOffset >= 0
                ? NextWorkingDate(doctor, today.AddDays(sample.DayOffset))
                : PreviousWorkingDate(doctor, today.AddDays(sample.DayOffset));

            var slot = doctor.FindSlot(sample.Time) ?? doctor.Slots[0];

            yield return new Appointment(
                userId,
                doctor.Id,
                sample.PatientName,
                sample.Email,
                sample.Phone,
                date,
                slot,
                sample.Note,
                referredBy: string.Empty,
                createdAtUtc: now.AddDays(-sample.CreatedDaysAgo));
        }
    }

    private static DateOnly NextWorkingDate(Doctor doctor, DateOnly date)
    {
        while (!doctor.WorksOn(date.DayOfWeek))
        {
            date = date.AddDays(1);
        }

        return date;
    }

    private static DateOnly PreviousWorkingDate(Doctor doctor, DateOnly date)
    {
        while (!doctor.WorksOn(date.DayOfWeek))
        {
            date = date.AddDays(-1);
        }

        return date;
    }

    private sealed record DemoAppointmentSample(
        int DoctorId,
        int DayOffset,
        string Time,
        string PatientName,
        string Email,
        string Phone,
        string Note,
        int CreatedDaysAgo);
}
