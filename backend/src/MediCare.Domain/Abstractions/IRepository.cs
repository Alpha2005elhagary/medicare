using MediCare.Domain.Common;

namespace MediCare.Domain.Abstractions;

/// <summary>
/// Generic persistence operations shared by all repositories.
/// </summary>
public interface IRepository<TEntity>
    where TEntity : BaseEntity
{
    Task<TEntity?> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    Task AddAsync(TEntity entity, CancellationToken cancellationToken = default);

    void Remove(TEntity entity);
}
