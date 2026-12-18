using MediCare.Application.DTOs.Doctors;
using MediCare.Domain.Entities;

namespace MediCare.Application.Mapping;

public static class DoctorMappings
{
    public static DoctorDto ToDto(Doctor doctor)
    {
        ArgumentNullException.ThrowIfNull(doctor);

        return new DoctorDto(
            doctor.Id,
            doctor.Name,
            doctor.Specialty,
            doctor.Avatar,
            doctor.Experience,
            doctor.Rating,
            doctor.Description,
            doctor.WorkingDays.AsReadOnly(),
            doctor.Slots.AsReadOnly());
    }
}
