using MediCare.Domain.Common;

namespace MediCare.Domain.Entities;

/// <summary>
/// A doctor who can receive appointments on specific week days and time slots.
/// </summary>
public class Doctor : BaseEntity
{
    // Required by EF Core.
    private Doctor()
    {
    }

    public Doctor(
        int id,
        string name,
        string specialty,
        string avatar,
        int experience,
        decimal rating,
        string description,
        IEnumerable<string> workingDays,
        IEnumerable<string> slots)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentException.ThrowIfNullOrWhiteSpace(specialty);
        ArgumentOutOfRangeException.ThrowIfNegative(experience);
        ArgumentOutOfRangeException.ThrowIfNegative(rating);

        Id = id;
        Name = name.Trim();
        Specialty = specialty.Trim();
        Avatar = avatar?.Trim() ?? string.Empty;
        Experience = experience;
        Rating = rating;
        Description = description?.Trim() ?? string.Empty;
        WorkingDays = workingDays
            .Where(day => !string.IsNullOrWhiteSpace(day))
            .Select(day => day.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        Slots = slots
            .Where(slot => !string.IsNullOrWhiteSpace(slot))
            .Select(slot => slot.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    public string Name { get; private set; } = string.Empty;

    public string Specialty { get; private set; } = string.Empty;

    public string Avatar { get; private set; } = string.Empty;

    public int Experience { get; private set; }

    public decimal Rating { get; private set; }

    public string Description { get; private set; } = string.Empty;

    /// <summary>Week-day abbreviations: Sun, Mon, Tue, Wed, Thu, Fri, Sat.</summary>
    public List<string> WorkingDays { get; private set; } = [];

    /// <summary>Time labels such as "09:30 AM".</summary>
    public List<string> Slots { get; private set; } = [];

    public bool WorksOn(DayOfWeek day)
        => WorkingDays.Contains(ToAbbreviation(day), StringComparer.OrdinalIgnoreCase);

    public bool OffersSlot(string time)
        => FindSlot(time) is not null;

    /// <summary>Returns the stored slot label (canonical casing) or null when the slot is not offered.</summary>
    public string? FindSlot(string? time)
    {
        if (string.IsNullOrWhiteSpace(time))
        {
            return null;
        }

        var normalized = time.Trim();
        return Slots.FirstOrDefault(slot => string.Equals(slot, normalized, StringComparison.OrdinalIgnoreCase));
    }

    public static string ToAbbreviation(DayOfWeek day) => day switch
    {
        DayOfWeek.Sunday => "Sun",
        DayOfWeek.Monday => "Mon",
        DayOfWeek.Tuesday => "Tue",
        DayOfWeek.Wednesday => "Wed",
        DayOfWeek.Thursday => "Thu",
        DayOfWeek.Friday => "Fri",
        DayOfWeek.Saturday => "Sat",
        _ => throw new ArgumentOutOfRangeException(nameof(day), day, "Unknown day of week."),
    };
}
