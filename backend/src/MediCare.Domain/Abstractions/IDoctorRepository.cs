using MediCare.Domain.Entities;

namespace MediCare.Domain.Abstractions;

public interface IDoctorRepository : IRepository<Doctor>
{
    Task<IReadOnlyList<Doctor>> GetAllAsync(CancellationToken cancellationToken = default);
}
