using MediCare.Application.Abstractions;
using MediCare.Application.Services;
using Microsoft.Extensions.DependencyInjection;

namespace MediCare.Application;

public static class DependencyInjection
{
    /// <summary>Registers the application use cases.</summary>
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IDoctorService, DoctorService>();
        services.AddScoped<IAppointmentService, AppointmentService>();
        services.AddScoped<IAuthService, AuthService>();

        return services;
    }
}
