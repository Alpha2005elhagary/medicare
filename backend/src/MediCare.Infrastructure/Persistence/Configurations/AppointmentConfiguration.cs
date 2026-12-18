using MediCare.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MediCare.Infrastructure.Persistence.Configurations;

public sealed class AppointmentConfiguration : IEntityTypeConfiguration<Appointment>
{
    public void Configure(EntityTypeBuilder<Appointment> builder)
    {
        builder.ToTable("Appointments");

        builder.HasKey(appointment => appointment.Id);

        builder.Property(appointment => appointment.PatientName).HasMaxLength(120).IsRequired();
        builder.Property(appointment => appointment.Email).HasMaxLength(256).IsRequired();
        builder.Property(appointment => appointment.Phone).HasMaxLength(20).IsRequired();
        builder.Property(appointment => appointment.Time).HasMaxLength(20).IsRequired();
        builder.Property(appointment => appointment.Note).HasMaxLength(300).IsRequired();
        builder.Property(appointment => appointment.ReferredBy).HasMaxLength(120).IsRequired();

        // Store the status as readable text ("Confirmed" / "Cancelled").
        builder.Property(appointment => appointment.Status)
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired();

        builder.HasOne(appointment => appointment.Doctor)
            .WithMany()
            .HasForeignKey(appointment => appointment.DoctorId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(appointment => new { appointment.DoctorId, appointment.Date, appointment.Time });
        builder.HasIndex(appointment => appointment.UserId);
    }
}
