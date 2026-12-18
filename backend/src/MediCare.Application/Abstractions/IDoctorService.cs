using MediCare.Application.DTOs.Doctors;

namespace MediCare.Application.Abstractions;

public interface IDoctorService
{
    Task<IReadOnlyList<DoctorDto>> GetAllAsync(CancellationToken cancellationToken = default);

    Task<DoctorDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
}
