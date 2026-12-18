using MediCare.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MediCare.Infrastructure.Persistence.Configurations;

public sealed class DoctorConfiguration : IEntityTypeConfiguration<Doctor>
{
    public void Configure(EntityTypeBuilder<Doctor> builder)
    {
        builder.ToTable("Doctors");

        builder.HasKey(doctor => doctor.Id);
        builder.Property(doctor => doctor.Id).ValueGeneratedNever();

        builder.Property(doctor => doctor.Name).HasMaxLength(120).IsRequired();
        builder.Property(doctor => doctor.Specialty).HasMaxLength(80).IsRequired();
        builder.Property(doctor => doctor.Avatar).HasMaxLength(200).IsRequired();
        builder.Property(doctor => doctor.Description).HasMaxLength(1000).IsRequired();
        builder.Property(doctor => doctor.Rating).HasPrecision(3, 1);

        // EF Core stores primitive collections as JSON in a single column.
        builder.Property(doctor => doctor.WorkingDays).IsRequired();
        builder.Property(doctor => doctor.Slots).IsRequired();
    }
}
