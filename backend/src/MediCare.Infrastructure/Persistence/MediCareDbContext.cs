using MediCare.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace MediCare.Infrastructure.Persistence;

public class MediCareDbContext : DbContext
{
    public MediCareDbContext(DbContextOptions<MediCareDbContext> options)
        : base(options)
    {
    }

    public DbSet<Doctor> Doctors => Set<Doctor>();

    public DbSet<Appointment> Appointments => Set<Appointment>();

    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(MediCareDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
