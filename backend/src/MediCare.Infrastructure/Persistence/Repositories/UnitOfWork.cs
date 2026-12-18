using MediCare.Domain.Abstractions;

namespace MediCare.Infrastructure.Persistence.Repositories;

internal sealed class UnitOfWork : IUnitOfWork
{
    private readonly MediCareDbContext _context;

    public UnitOfWork(MediCareDbContext context)
    {
        _context = context;
        Doctors = new DoctorRepository(context);
        Appointments = new AppointmentRepository(context);
        Users = new UserRepository(context);
    }

    public IDoctorRepository Doctors { get; }

    public IAppointmentRepository Appointments { get; }

    public IUserRepository Users { get; }

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        => _context.SaveChangesAsync(cancellationToken);
}
