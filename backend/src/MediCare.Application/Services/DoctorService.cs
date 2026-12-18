using MediCare.Application.Abstractions;
using MediCare.Application.Common.Exceptions;
using MediCare.Application.DTOs.Doctors;
using MediCare.Application.Mapping;
using MediCare.Domain.Abstractions;

namespace MediCare.Application.Services;

internal sealed class DoctorService : IDoctorService
{
    private readonly IUnitOfWork _unitOfWork;

    public DoctorService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<DoctorDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var doctors = await _unitOfWork.Doctors.GetAllAsync(cancellationToken);
        return doctors.Select(DoctorMappings.ToDto).ToList();
    }

    public async Task<DoctorDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var doctor = await _unitOfWork.Doctors.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"Doctor {id} was not found.");

        return DoctorMappings.ToDto(doctor);
    }
}
