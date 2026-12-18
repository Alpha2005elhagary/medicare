using MediCare.Domain.Common;

namespace MediCare.Domain.Entities;

/// <summary>
/// A registered patient account. Appointments belong to exactly one user.
/// </summary>
public class User : BaseEntity
{
    // Required by EF Core.
    private User()
    {
    }

    public User(string fullName, string email, string passwordHash, DateTime createdAtUtc)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(fullName);
        ArgumentException.ThrowIfNullOrWhiteSpace(email);
        ArgumentException.ThrowIfNullOrWhiteSpace(passwordHash);

        FullName = fullName.Trim();
        Email = NormalizeEmail(email);
        PasswordHash = passwordHash;
        CreatedAtUtc = createdAtUtc;
    }

    public string FullName { get; private set; } = string.Empty;

    public string Email { get; private set; } = string.Empty;

    public string PasswordHash { get; private set; } = string.Empty;

    public DateTime CreatedAtUtc { get; private set; }

    public ICollection<Appointment> Appointments { get; private set; } = new List<Appointment>();

    public static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();
}
