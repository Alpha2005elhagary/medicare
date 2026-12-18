namespace MediCare.Application.Common.Interfaces;

/// <summary>Gives the signed-in user of the current request to the application layer.</summary>
public interface ICurrentUserService
{
    int UserId { get; }

    string Email { get; }
}
