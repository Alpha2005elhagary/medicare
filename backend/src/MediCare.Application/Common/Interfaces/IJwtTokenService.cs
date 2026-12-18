using MediCare.Application.Common.Models;
using MediCare.Domain.Entities;

namespace MediCare.Application.Common.Interfaces;

public interface IJwtTokenService
{
    AccessToken GenerateToken(User user);
}
