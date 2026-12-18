using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace MediCare.Infrastructure.Persistence;

/// <summary>
/// Design-time factory used by the "dotnet ef" tools (migrations add / database update).
/// Set ConnectionStrings__DefaultConnection in the environment to target another server.
/// </summary>
public sealed class MediCareDbContextFactory : IDesignTimeDbContextFactory<MediCareDbContext>
{
    private const string DevelopmentConnectionString =
        "Server=127.0.0.1,1433;Database=MediCareDb;User Id=sa;Password=MediCare!2026;TrustServerCertificate=True;";

    public MediCareDbContext CreateDbContext(string[] args)
    {
        var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            connectionString = DevelopmentConnectionString;
        }

        var options = new DbContextOptionsBuilder<MediCareDbContext>()
            .UseSqlServer(connectionString)
            .Options;

        return new MediCareDbContext(options);
    }
}
