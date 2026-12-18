# MediCare API - production container image (Render / any Docker host)

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Restore first so Docker can cache the NuGet layer.
COPY MediCare.sln ./
COPY src/MediCare.Domain/MediCare.Domain.csproj src/MediCare.Domain/
COPY src/MediCare.Application/MediCare.Application.csproj src/MediCare.Application/
COPY src/MediCare.Infrastructure/MediCare.Infrastructure.csproj src/MediCare.Infrastructure/
COPY src/MediCare.API/MediCare.API.csproj src/MediCare.API/
RUN dotnet restore src/MediCare.API/MediCare.API.csproj

COPY src/ src/
RUN dotnet publish src/MediCare.API/MediCare.API.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 8080
ENTRYPOINT ["dotnet", "MediCare.API.dll"]
