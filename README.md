# MediCare — Medical Booking App

A small, responsive medical appointment booking application built with **React** for the ITI Menofya DotNet Belts React project.

Patients can browse doctors, search and filter by specialty, view doctor details, book an appointment, and manage (reschedule or cancel) their appointments. The front end works with **Firebase (Authentication + Firestore)** or with the **MediCare ASP.NET Core .NET 10 API** (Clean Architecture, EF Core Code First, SQL Server, JWT, Axios) in [`backend/`](backend/README.md). Pick the backend with `VITE_BACKEND`; when the `VITE_FIREBASE_*` values exist, Firebase is the default.

---

## Features

### Core requirements

- **Doctors list** fetched from Firebase Firestore (or the .NET API with Axios in API mode).
- **12 doctors** with search by name using a **controlled input** and debounced filtering.
- **Filter by specialty** + **Favorites only** filter.
- **Sorting** for doctors (name, highest rated, most experienced) and **pagination** (6 doctors per page).
- **Favorite doctors** stored in a global Zustand store and persisted in `localStorage`.
- **Doctor details page** at `/doctors/:id` (dynamic route parameter) with bio, working days, time slots, and rating.
- **Book appointment form** built with **React Hook Form** and full validation:
  - patient name, email, phone, doctor, date, and time are required
  - email format validation
  - phone format validation
  - date must be today or in the future and one of the doctor's working days
  - time slots update based on the selected doctor
- **Uncontrolled input example** using `useRef` (`Referred by` field in the booking form).
- **Appointments CRUD** (Firebase Firestore or .NET API):
  - **Create** — booking form with React Hook Form validation
  - **Read** — only the signed-in account's appointments, with All / Upcoming / Past tabs, sorting, and pagination (4 per page)
  - **Update / Reschedule** — modal form with the doctor's slots and working days
  - **Delete / Cancel** — confirmation dialog
- The same booking rules are checked in both modes: future date, doctor working day, doctor slot, and no double booking.
- **Toast feedback** after booking, rescheduling, cancelling, and saving the profile.
- **Loading, error, and empty states** on every data-driven page, including skeleton cards for doctors, doctor details, and appointments.
- **Profile & Settings page**:
  - React Hook Form for patient profile (persisted with Zustand)
  - Light / Dark theme toggle (Zustand, persisted)
  - Favorite doctors list
- **404 Not Found page** for invalid routes with links back to the app.
- **Responsive layout** for desktop and mobile widths.
- **Lazy-loaded routes** with React Router data mode (`createBrowserRouter` + route `lazy`).

### Bonus features implemented

- **Authentication**: Firebase Authentication (Email/Password) or JWT with the .NET API. Sign in, sign up, one-click demo account, sign out, protected routes, and session restore on reload.
- **Per-account appointments**: every account sees only its own bookings. A new account starts with an empty appointments page and can then book its first visit; the demo account has 5 sample appointments.
- **Dark / Light theme**
- **Favorites** persisted with Zustand
- **Pagination** on doctors and appointments
- **Sorting** on doctors and appointments
- **Debounced search**
- **Route lazy loading**
- **Skeleton loading UI + rich motion design**: animated hero, page transitions, staggered card reveals, hover micro-interactions, modal and toast animations, and `prefers-reduced-motion` support
- **Time slot preselection** from the doctor details page
- **Appointment tabs** (All / Upcoming / Past)

---

## Demo account

| Email | Password |
| --- | --- |
| `demo@medicare.app` | `demo1234` |

You can also press **Use Demo Account** on the login page, or create your own account from the Register page. Accounts and appointments are stored in Firebase (Auth + Firestore) or in SQL Server through the .NET API, so they work from any browser.

The demo account includes 5 sample appointments (4 upcoming + 1 past). Any new account starts with an empty **My Appointments** page and only sees the bookings it creates.

---

## Screenshots

| Doctors list | Doctor details |
| --- | --- |
| ![Doctors list](screenshots/01-doctors.png) | ![Doctor details](screenshots/02-doctor-details.png) |

| Book appointment | My appointments |
| --- | --- |
| ![Book appointment](screenshots/03-book-appointment.png) | ![My appointments](screenshots/04-appointments.png) |

| Profile & settings | Login |
| --- | --- |
| ![Profile](screenshots/05-profile.png) | ![Login](screenshots/08-login.png) |

| Register | Dark theme |
| --- | --- |
| ![Register](screenshots/09-register.png) | ![Dark theme](screenshots/10-home-dark.png) |

| 404 page | Mobile view |
| --- | --- |
| ![404 page](screenshots/06-not-found.png) | ![Mobile doctors list](screenshots/07-doctors-mobile.png) |

---

## Technologies used

| Technology | Purpose |
| --- | --- |
| React 18 + Vite | UI and build tool |
| Tailwind CSS (Stitch design tokens) | Responsive UI and light/dark theme |
| React Router 6 (Data mode) | Routing, dynamic params, nested protected routes, lazy routes, 404 |
| Axios | REST API requests with a JWT bearer token |
| React Hook Form | Booking, reschedule, login, register, and profile forms + validation |
| Zustand (`persist`) | Favorites, theme, profile, and auth token/user state |
| Firebase Auth + Firestore | Authentication and database for the hosted front end |
| ASP.NET Core .NET 10 Web API (MVC) | Optional backend REST API in `backend/` |
| Entity Framework Core + SQL Server | Code-first database and migrations (API mode) |
| JWT + PBKDF2 | Bearer authentication and password hashing (API mode) |

See [`backend/README.md`](backend/README.md) for the backend architecture (Clean Architecture, SOLID, Repository, Unit of Work, Dependency Injection) and migration commands.

---

## Project structure

```
├── backend/                     # ASP.NET Core .NET 10 Web API (Clean Architecture)
│   ├── MediCare.sln
│   ├── README.md
│   └── src/
│       ├── MediCare.Domain/         # Entities, domain rules, repository contracts
│       ├── MediCare.Application/    # DTOs, services, mappings, abstractions
│       ├── MediCare.Infrastructure/ # EF Core DbContext, migrations, repositories, JWT, hashing
│       └── MediCare.API/            # Controllers, middleware, JWT/CORS/Swagger setup
├── firebase/
│   └── firestore.rules          # Firestore security rules
├── scripts/
│   └── seed-firebase.mjs        # Seeds doctors + demo appointments into Firestore
├── firebase.json                # Firebase Hosting config (static front end only)
├── .firebaserc
├── public/
│   ├── avatars/                 # Local doctor avatar SVGs
│   ├── favicon.svg
│   └── _redirects               # SPA fallback for Netlify
├── screenshots/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── Layout.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── DoctorCard.jsx
│   │   ├── AppointmentCard.jsx
│   │   ├── ConfirmDialog.jsx
│   │   ├── RescheduleModal.jsx
│   │   ├── Pagination.jsx
│   │   ├── Feedback.jsx         # Loaders, error, empty, skeletons
│   │   └── ToastProvider.jsx
│   ├── pages/
│   │   ├── DoctorsPage.jsx
│   │   ├── DoctorDetailsPage.jsx
│   │   ├── BookAppointmentPage.jsx
│   │   ├── AppointmentsPage.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   └── NotFoundPage.jsx
│   ├── services/
│   │   ├── api.js               # Data layer: Firebase or Axios (.NET API) functions
│   │   ├── firebase.js          # Firebase app + Auth + Firestore (Firebase mode)
│   │   └── tokenStore.js        # Keeps the JWT for the Axios interceptor
│   ├── stores/
│   │   ├── useAppStore.js       # Favorites, theme, profile
│   │   └── useAuthStore.js      # Auth through the .NET API (JWT)
│   ├── hooks/
│   │   └── useDebouncedValue.js
│   ├── routes/
│   │   └── router.jsx
│   ├── utils/
│   │   └── format.js
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── .env.example
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

---

## Routes

| Route | Page | Access |
| --- | --- | --- |
| `/` | Home / Doctors list (search, filters, sorting, pagination) | Public |
| `/doctors/:id` | Doctor Details | Public |
| `/login` | Sign In | Public |
| `/register` | Create Account | Public |
| `/appointments/new` | Book Appointment (`?doctorId=` and `?time=` supported) | Protected |
| `/appointments` | My Appointments (tabs, sorting, pagination, reschedule, cancel) | Protected |
| `/profile` | Profile & Settings | Protected |
| `*` | 404 Not Found | Public |

Protected routes redirect to `/login` when signed out, then return to the requested page after signing in.

---

## Getting started

### Option A — Firebase (default when `VITE_FIREBASE_*` values exist)

1. Copy `.env.example` to `.env` and fill the `VITE_FIREBASE_*` values from Firebase Console (Project settings -> Web app).
2. Enable **Email/Password** in Firebase Authentication.
3. Firestore already contains 12 doctors and the demo appointments. To re-seed:

```bash
npm run seed:firebase
```

The demo Firebase Auth account (`demo@medicare.app` / `demo1234`) is created automatically on the first **Use Demo Account** click.

**Firestore security rules** (`firebase/firestore.rules`, deployed with `npm run deploy:rules`):

- `doctors`: public read, client writes are disabled (edit from the Firebase Console).
- `appointments`: each signed-in patient can read and change only their own appointments (`userId` = account email).
- `bookedSlots`: stores only the slot availability (doctor, date, time, owner email) so signed-in patients can check for double booking without reading other patients' appointments. Each patient can write or delete only their own slot.

### Option B — .NET API

Set `VITE_BACKEND=api` and `VITE_API_URL=http://localhost:5090/api` in `.env`, then start SQL Server and the API (see [`backend/README.md`](backend/README.md)):

```bash
docker run -d --name medicare-sql \
  -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=MediCare!2026" \
  -e "MSSQL_PID=Developer" -p 127.0.0.1:1433:1433 \
  mcr.microsoft.com/mssql/server:2022-latest

cd backend
dotnet run --project src/MediCare.API
```

The API listens on **http://localhost:5090** (Swagger: `http://localhost:5090/swagger`). On first start it applies the EF Core migration and seeds the 12 doctors and the demo account.

### Start the React app

```bash
npm install
npm run dev
```

Open **http://127.0.0.1:5173**.

### Build for production

```bash
npm run build
npm run preview
```

---

## Environment variables

Copy `.env.example` to `.env` and fill the values:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_BACKEND` | unset | `firebase` or `api`. When unset: Firebase if the `VITE_FIREBASE_*` values exist, otherwise the .NET API |
| `VITE_FIREBASE_API_KEY` | — | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | — | Firebase Auth domain (`<project>.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID` | — | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | — | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | — | Firebase sender ID |
| `VITE_FIREBASE_APP_ID` | — | Firebase Web app ID |
| `VITE_API_URL` | `http://localhost:5090/api` | Base URL of the .NET API, including `/api` (API mode only) |

`.env` is ignored by Git and is **not** included in the submission ZIP. Only `.env.example` is included.

---

## Backend API

All request and response field names match the React app (`id`, `name`, `specialty`, `workingDays`, `slots`, `patientName`, `doctorName`, `date`, `time`, `status`, `createdAt`, `userId`).

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/doctors` | Public | List all doctors |
| `GET` | `/api/doctors/:id` | Public | Get one doctor |
| `POST` | `/api/auth/register` | Public | Create an account, return JWT |
| `POST` | `/api/auth/login` | Public | Sign in, return JWT |
| `POST` | `/api/auth/demo` | Public | Sign in as the demo account |
| `GET` | `/api/auth/me` | Bearer | Profile of the signed-in account |
| `GET` | `/api/appointments` | Bearer | Appointments of the signed-in account |
| `GET` | `/api/appointments/:id` | Bearer | One appointment of the signed-in account |
| `POST` | `/api/appointments` | Bearer | Book an appointment |
| `PUT` | `/api/appointments/:id` | Bearer | Reschedule an appointment |
| `DELETE` | `/api/appointments/:id` | Bearer | Cancel and delete an appointment |

- The JWT is stored in the auth store (`medicare-auth-store`) and sent as `Authorization: Bearer <token>` by an Axios interceptor.
- Appointments of another account return **404**. Missing or expired tokens return **401**.
- Booking rules (date, doctor working days, doctor slots, no double booking) are enforced by the API; the UI shows the API message.
- CORS on the API allows `http://localhost:5173` and `http://127.0.0.1:5173` by default (see `Cors:AllowedOrigins` in `backend/src/MediCare.API/appsettings.json`).

Appointment object shape returned by the API:

```json
{
  "id": 6,
  "userId": "demo@medicare.app",
  "patientName": "Alex Morgan",
  "email": "alex.morgan@example.com",
  "phone": "+20 100 123 4567",
  "doctorId": 3,
  "doctorName": "Dr. Layla Nour",
  "specialty": "Pediatrics",
  "date": "2026-12-22",
  "time": "09:30 AM",
  "note": "Routine checkup.",
  "referredBy": "",
  "status": "confirmed",
  "createdAt": "2026-12-15T10:00:00Z"
}
```

---

## Notes on state and forms

- **Controlled input:** the doctor search field on the home page.
- **Uncontrolled input:** the optional "Referred by" field in the booking form, read with `useRef` on submit.
- **React Hook Form:** used for the booking form, the reschedule modal, the login/register forms, and the profile form, with visible validation messages.
- **Zustand:**
  - `medicare-app-store`: `favorites`, `theme`, and `profile` (persisted)
  - `medicare-auth-store`: `token` and `currentUser` (persisted); `restoreSession()` checks the saved token with `GET /api/auth/me`
  - Local UI state (filters, sorting, pagination, modals, loading flags) stays inside components.

---

## Deployment

**Live demo (current build):** https://sublime-formula-461415-v7.web.app

The front end is a static Vite build and can be hosted on Firebase Hosting, Vercel, Netlify, Cloudflare Pages, or GitHub Pages.

- Build command: `npm run build`
- Output directory: `dist`
- **Firebase mode** works directly from any static host (Firebase Auth + Firestore). The live site uses this mode.
- **API mode:** the .NET API must be reachable from the browser. Set `VITE_BACKEND=api`, set `VITE_API_URL` to the public URL of the deployed API, and add the front-end origin to `Cors:AllowedOrigins`.
- `public/_redirects` is included for Netlify SPA routing. For other hosts, configure a rewrite of all routes to `/index.html`.

### .NET backend on MonsterASP (optional)

The backend can be deployed to MonsterASP (free .NET 10 / x86 hosting) via the included GitHub Actions workflow (`.github/workflows/deploy-backend-monsterasp.yml`).

1. Create a MonsterASP website and an MSSQL database (see their control panel).
2. In the website settings set the .NET runtime to **.NET 10 (x86)** and enable **HTTPS (Let's Encrypt)**.
3. In **Scripting → Environment variables** set:
   - `ConnectionStrings__DefaultConnection` = the **local** connection string from the database panel.
   - `Jwt__Key` = a strong key (at least 32 bytes).
4. In the GitHub repository settings add these secrets:
   - `MONSTERASP_FTP_HOST` = `site119211.siteasp.net`
   - `MONSTERASP_FTP_USERNAME` = `site119211`
   - `MONSTERASP_FTP_PASSWORD` = your FTP password
5. Push to `master` (or run the workflow manually). The workflow builds `backend/src/MediCare.API`, publishes for `win-x86`, deploys by FTP to `/wwwroot`, then checks `http://itiproject.tryasp.net/api/health` (the health check is non-fatal until HTTPS is enabled).

The backend applies EF Core migrations and seeds the 12 doctors + demo account on first start. CORS already allows the Firebase hosting origin.

To make the hosted front end use this backend, rebuild with `VITE_BACKEND=api VITE_API_URL=https://itiproject.tryasp.net/api` and redeploy Firebase Hosting.

### Firebase Hosting (front end only)

`firebase.json` and `.firebaserc` are configured for the project (`sublime-formula-461415-v7`), with `dist` as the public folder and a single-page-app rewrite to `/index.html`.

```bash
firebase login
npm run seed:firebase    # optional: re-seed demo appointments + booked slots (doctors are skipped when they exist)
npm run deploy:rules     # deploy Firestore rules (firebase/firestore.rules)
npm run deploy:hosting   # build + deploy Hosting
```

Do not commit `.env`.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run start` | Start the Vite dev server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run seed:firebase` | Seed Firestore with 12 doctors and 5 demo appointments |
| `npm run deploy:rules` | Deploy Firestore security rules |
| `npm run deploy:hosting` | Build and deploy the front end to Firebase Hosting |
| `npm run deploy` | Build and deploy the front end to Firebase Hosting |

See [`backend/README.md`](backend/README.md) for backend commands (migrations, seeding, running the API).
