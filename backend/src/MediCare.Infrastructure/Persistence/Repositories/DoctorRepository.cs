using MediCare.Domain.Abstractions;
using MediCare.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace MediCare.Infrastructure.Persistence.Repositories;

internal sealed class DoctorRepository : Repository<Doctor>, IDoctorRepository
{
    public DoctorRepository(MediCareDbContext context)
        : base(context)
    {
    }

    public async Task<IReadOnlyList<Doctor>> GetAllAsync(CancellationToken cancellationToken = default)
        => await Set.AsNoTracking()
            .OrderBy(doctor => doctor.Id)
            .ToListAsync(cancellationToken);
}
