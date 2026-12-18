namespace MediCare.Domain.Common;

/// <summary>
/// Base type for all domain entities. The identifier is assigned by the persistence layer.
/// </summary>
public abstract class BaseEntity
{
    public int Id { get; protected set; }
}
