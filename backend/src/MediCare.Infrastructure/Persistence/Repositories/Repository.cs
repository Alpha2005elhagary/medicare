using MediCare.Domain.Abstractions;
using MediCare.Domain.Common;
using Microsoft.EntityFrameworkCore;

namespace MediCare.Infrastructure.Persistence.Repositories;

/// <summary>
/// Generic EF Core repository. Derived repositories add entity-specific queries.
/// </summary>
public class Repository<TEntity> : IRepository<TEntity>
    where TEntity : BaseEntity
{
    protected Repository(MediCareDbContext context)
    {
        Context = context;
        Set = context.Set<TEntity>();
    }

    protected MediCareDbContext Context { get; }

    protected DbSet<TEntity> Set { get; }

    public virtual async Task<TEntity?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        => await Set.FindAsync([id], cancellationToken);

    public virtual async Task AddAsync(TEntity entity, CancellationToken cancellationToken = default)
        => await Set.AddAsync(entity, cancellationToken);

    public virtual void Remove(TEntity entity)
        => Set.Remove(entity);
}
