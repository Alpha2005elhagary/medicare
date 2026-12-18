# MediCare Backend — ASP.NET Core 10 Web API

Backend for the MediCare appointment booking app. It is built with **.NET 10**, **ASP.NET Core MVC controllers**, **Entity Framework Core (Code First + Migrations)** on **SQL Server**, and **JWT authentication**.

The API follows **Clean Architecture**: dependencies point inward only.

```
MediCare.API  ──────────►  MediCare.Application  ──────────►  MediCare.Domain
      │                            ▲
      └──────►  MediCare.Infrastructure  ──────────►  (Application + Domain)
```

| Project | Responsibility | References |
| --- | --- | --- |
| `src/MediCare.Domain` | Entities, enums, domain rules, repository contracts. No framework packages. | — |
| `src/MediCare.Application` | Use cases (services), DTOs, validation, mappings, abstractions (`IUnitOfWork`, `IJwtTokenService`, `ICurrentUserService`, ...). | Domain |
| `src/MediCare.Infrastructure` | EF Core `DbContext`, configurations, migrations, repositories, Unit of Work, PBKDF2 password hasher, JWT token service, database seeder. | Application |
| `src/MediCare.API` | MVC controllers, middleware, JWT/CORS/Swagger setup, `Program.cs`. | Application, Infrastructure |

---

## Architecture and design

### Layers and SOLID

- **SRP** — Controllers only translate HTTP. Services hold one use case each (`DoctorService`, `AppointmentService`, `AuthService`). Entities hold their own state rules (`Doctor.WorksOn`, `Doctor.FindSlot`, `Appointment.Reschedule`). Repositories only talk to the database. Mappings are separate static mappers.
- **OCP** — New features extend the layers (new service + DTO + controller action) without changing existing classes. The generic `Repository<TEntity>` is extended by specific repositories.
- **LSP** — `DoctorRepository`, `AppointmentRepository`, `UserRepository` can replace `Repository<TEntity>` and keep its contract.
- **ISP** — Small focused interfaces: `IDoctorRepository`, `IAppointmentRepository`, `IUserRepository`, `IJwtTokenService`, `IPasswordHasher`, `IDateTimeProvider`, `ICurrentUserService`.
- **DIP** — Application and Domain depend on interfaces only. Infrastructure and API provide the implementations through built-in Dependency Injection.

### Design patterns used

| Pattern | Where |
| --- | --- |
| Repository | `IRepository<T>`, `IDoctorRepository`, `IAppointmentRepository`, `IUserRepository` + EF Core implementations |
| Unit of Work | `IUnitOfWork` / `UnitOfWork` groups repositories and one `SaveChangesAsync` transaction |
| Dependency Injection | `AddApplication()`, `AddInfrastructure()`, constructor injection everywhere |
| Middleware (chain of responsibility) | `ExceptionHandlingMiddleware` converts exceptions to one JSON error shape |
| Options pattern | `JwtOptions` bound from the `Jwt` config section |
| Strategy / abstraction | `IPasswordHasher`, `IJwtTokenService`, `IDateTimeProvider`, `ICurrentUserService` |
| Factory | `MediCareDbContextFactory` (design-time), `CreatedAtAction` responses |
| Static mapping | `DoctorMappings`, `AppointmentMappings` (no reflection, no extra library) |
| Domain guard / exceptions | `DomainException` (business rule → 400), `NotFoundException` (404), `ConflictException` (409), `UnauthorizedException` (401) |

### Code-first migrations

- `MediCareDbContext` + `IEntityTypeConfiguration` classes (`DoctorConfiguration`, `UserConfiguration`, `AppointmentConfiguration`).
- Migration `InitialCreate` is in `src/MediCare.Infrastructure/Persistence/Migrations`.
- The API applies pending migrations and seeds data on startup (`DatabaseInitializer`). Seeding is idempotent: 12 doctors, the demo account `demo@medicare.app` / `demo1234`, and 5 sample appointments (4 upcoming + 1 past, relative to today).
- Each new user starts with 0 appointments and only sees its own bookings.

---

## API endpoints

Base URL in development: `http://localhost:5090` (Swagger UI: `http://localhost:5090/swagger`).

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/doctors` | Public | List all doctors |
| `GET` | `/api/doctors/{id}` | Public | Get one doctor |
| `POST` | `/api/auth/register` | Public | Create an account, return JWT |
| `POST` | `/api/auth/login` | Public | Sign in, return JWT |
| `POST` | `/api/auth/demo` | Public | Sign in as the demo account |
| `GET` | `/api/auth/me` | Bearer | Profile of the signed-in account |
| `GET` | `/api/appointments` | Bearer | Appointments of the signed-in account |
| `GET` | `/api/appointments/{id}` | Bearer | One appointment of the signed-in account |
| `POST` | `/api/appointments` | Bearer | Book an appointment |
| `PUT` | `/api/appointments/{id}` | Bearer | Reschedule an appointment |
| `DELETE` | `/api/appointments/{id}` | Bearer | Cancel and delete an appointment |

Appointments of another account always return **404**. Missing or invalid tokens return **401**.

### Create appointment body

```json
{
  "patientName": "Alex Morgan",
  "email": "alex.morgan@example.com",
  "phone": "+20 100 123 4567",
  "doctorId": 3,
  "date": "2026-12-22",
  "time": "09:30 AM",
  "note": "Routine checkup.",
  "referredBy": ""
}
```

### Business rules

- Date must be today or later.
- The doctor must work on that day of the week.
- The time must be one of the doctor's slots (case-insensitive, stored in canonical casing).
- The same doctor cannot have two confirmed appointments on the same date and time slot.
- Reschedule applies the same rules and keeps the old note when `note` is omitted.
- `doctorName`, `specialty`, `status`, `createdAt`, and the owning user are set by the server, never by the client.

### Error shape

```json
{
  "title": "Conflict",
  "status": 409,
  "detail": "This time slot is already booked. Please choose another time.",
  "message": "This time slot is already booked. Please choose another time."
}
```

---

## Run locally

### 1. Start SQL Server

With Docker:

```bash
docker run -d --name medicare-sql \
  -e "ACCEPT_EULA=Y" \
  -e "MSSQL_SA_PASSWORD=MediCare!2026" \
  -e "MSSQL_PID=Developer" \
  -p 127.0.0.1:1433:1433 \
  mcr.microsoft.com/mssql/server:2022-latest
```

Or change `ConnectionStrings:DefaultConnection` in `src/MediCare.API/appsettings.json` (or set the environment variable `ConnectionStrings__DefaultConnection`).

### 2. Run the API

```bash
cd backend
dotnet run --project src/MediCare.API
```

Open `http://localhost:5090/swagger`. On first start the API creates `MediCareDb`, applies `InitialCreate`, and seeds the data.

### 3. EF Core migrations

The `dotnet-ef` global tool is required (`dotnet tool install --global dotnet-ef`).

```bash
cd backend

# Add a new migration after changing entities/configuration
dotnet ef migrations add <Name> \
  --project src/MediCare.Infrastructure \
  --startup-project src/MediCare.API \
  --output-dir Persistence/Migrations

# Apply migrations manually
dotnet ef database update \
  --project src/MediCare.Infrastructure \
  --startup-project src/MediCare.API

# Remove the last migration
dotnet ef migrations remove \
  --project src/MediCare.Infrastructure \
  --startup-project src/MediCare.API

# Generate SQL script for production
dotnet ef migrations script \
  --project src/MediCare.Infrastructure \
  --startup-project src/MediCare.API \
  -o migrations.sql
```

Design-time commands read `ConnectionStrings__DefaultConnection` from the environment, or use the local Docker connection string above.

### 4. Build

```bash
cd backend
dotnet build MediCare.sln
```

---

## Configuration

`src/MediCare.API/appsettings.json` contains development values. Override them with environment variables or user secrets in production:

| Setting | Environment variable | Notes |
| --- | --- | --- |
| `ConnectionStrings:DefaultConnection` | `ConnectionStrings__DefaultConnection` | SQL Server connection string |
| `Jwt:Issuer` | `Jwt__Issuer` | Token issuer |
| `Jwt:Audience` | `Jwt__Audience` | Token audience |
| `Jwt:Key` | `Jwt__Key` | HMAC signing key, at least 32 bytes. **Change it in production.** |
| `Jwt:ExpiryMinutes` | `Jwt__ExpiryMinutes` | Token lifetime (default 120) |
| `Cors:AllowedOrigins` | `Cors__AllowedOrigins__0`... | Origins allowed to call the API (defaults include `http://localhost:5173`) |

> The default connection string and JWT key are for local development only. Do not use them in production.

---

## Deploy to Render (Docker + SQL Server)

The repo includes `backend/Dockerfile` and `render.yaml` at the project root.

1. Push the repo to GitHub.
2. Create a free SQL Server database with a public endpoint (for example MonsterASP.NET free MSSQL: create the database, enable **Remote access**, copy the **remote** connection string).
3. In Render: **New → Blueprint**, pick the repo, and apply `render.yaml`. It creates the `medicare-api` web service (Docker, free plan, health check `/api/health`).
4. Set `ConnectionStrings__DefaultConnection` to the SQL Server connection string. `Jwt__Key` is generated by Render. CORS already allows the Firebase Hosting origins.
5. Open `https://<service>.onrender.com/api/health` and `https://<service>.onrender.com/api/doctors`.

On startup the API applies the EF Core migrations and seeds the doctors and the demo account.

To point the React app at the deployed API, set in `.env`:

```
VITE_BACKEND=api
VITE_API_URL=https://<service>.onrender.com/api
```

Then run `npm run deploy`.

---

## Connect the React app (optional)

The API returns the same JSON field names the React app already uses (`id`, `name`, `specialty`, `workingDays`, `slots`, `patientName`, `doctorName`, `specialty`, `date`, `time`, `status`, `createdAt`, `userId`). The front end uses Firebase by default when `VITE_FIREBASE_*` values are present. To switch it to this .NET API:

- Set `VITE_BACKEND=api` and `VITE_API_URL=http://localhost:5090/api` in the root `.env`.
- The front end sends `Authorization: Bearer <token>` for `/api/appointments*` and `/api/auth/me`.
- It calls `/api/auth/login`, `/api/auth/register`, and `/api/auth/demo` instead of Firebase Auth, and sends all appointments through `/api/appointments`.

---

## Project structure

```
backend/
├── MediCare.sln
├── README.md
└── src/
    ├── MediCare.Domain/
    │   ├── Abstractions/          # IRepository, IDoctorRepository, IAppointmentRepository, IUserRepository, IUnitOfWork
    │   ├── Common/                # BaseEntity
    │   ├── Entities/              # Doctor, Appointment, User
    │   ├── Enums/                 # AppointmentStatus
    │   └── Exceptions/            # DomainException
    ├── MediCare.Application/
    │   ├── Abstractions/          # IDoctorService, IAppointmentService, IAuthService
    │   ├── Common/                # Interfaces, Models, Exceptions, DemoAccount
    │   ├── DTOs/                  # Auth, Doctors, Appointments
    │   ├── Mapping/               # DoctorMappings, AppointmentMappings
    │   ├── Services/              # DoctorService, AppointmentService, AuthService
    │   └── DependencyInjection.cs
    ├── MediCare.Infrastructure/
    │   ├── Auth/                  # JwtOptions, JwtTokenService, PasswordHasher
    │   ├── Persistence/
    │   │   ├── Configurations/    # EF Core entity configurations
    │   │   ├── Migrations/        # InitialCreate (code-first migration)
    │   │   ├── Repositories/      # Repository<T>, Doctor/Appointment/User repositories, UnitOfWork
    │   │   ├── DatabaseInitializer.cs
    │   │   ├── DoctorSeedData.cs
    │   │   ├── MediCareDbContext.cs
    │   │   └── MediCareDbContextFactory.cs
    │   └── DependencyInjection.cs
    └── MediCare.API/
        ├── Controllers/           # AuthController, DoctorsController, AppointmentsController
        ├── Middleware/            # ExceptionHandlingMiddleware
        ├── Services/              # CurrentUserService, SystemDateTimeProvider
        ├── Program.cs
        ├── appsettings.json
        └── Properties/launchSettings.json
```
