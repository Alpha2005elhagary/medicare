# MediCare — Medical Booking App

A small, responsive medical appointment booking application built with **React** for the ITI Menofya DotNet Belts React project.

Patients can browse doctors, search and filter by specialty, view doctor details, book an appointment, and manage (reschedule or cancel) their appointments. All data comes from a REST API served by `json-server` and is requested with **Axios**.

---

## Features

### Core requirements

- **Doctors list** fetched from the API with Axios (`GET /doctors`).
- **Search doctors by name** with a controlled input and debounced filtering.
- **Filter by specialty** + **Favorites only** filter.
- **Favorite doctors** stored in a global Zustand store and persisted in `localStorage`.
- **Doctor details page** at `/doctors/:id` (dynamic route parameter) with bio, working days, time slots, fee, and rating.
- **Book appointment form** built with **React Hook Form** and full validation:
  - patient name, email, phone, doctor, date, time are required
  - email format validation
  - phone format validation
  - date must be today or in the future
  - time slots update based on the selected doctor
- **Uncontrolled input example** using `useRef` (`Referred by` field in the booking form).
- **Appointments CRUD**:
  - **Create** — `POST /appointments` after RHF validation
  - **Read** — `GET /appointments` with All / Upcoming / Past tabs
  - **Update / Reschedule** — modal form + `PUT /appointments/:id`
  - **Delete / Cancel** — confirmation dialog + `DELETE /appointments/:id`
- **Toast feedback** after booking, rescheduling, cancelling, and saving the profile.
- **Loading, error, and empty states** on every data-driven page, plus skeleton cards for doctors.
- **Profile & Settings page**:
  - React Hook Form for patient profile (persisted with Zustand)
  - Light / Dark theme toggle (Zustand, persisted)
  - Favorite doctors list
- **404 Not Found page** for invalid routes with links back to the app.
- **Responsive layout** for desktop and mobile widths.
- **Lazy-loaded routes** with React Router data mode (`createBrowserRouter` + route `lazy`).

### Bonus extras implemented

- Debounced search
- Favorite doctors persisted with Zustand `persist`
- Dark / Light theme
- Lazy loading of route pages
- Skeleton loading UI
- Time slot preselection from the doctor details page
- Appointment tabs (All / Upcoming / Past)

---

## Screenshots

| Doctors list | Doctor details |
| --- | --- |
| ![Doctors list](screenshots/01-doctors.png) | ![Doctor details](screenshots/02-doctor-details.png) |

| Book appointment | My appointments |
| --- | --- |
| ![Book appointment](screenshots/03-book-appointment.png) | ![My appointments](screenshots/04-appointments.png) |

| Profile & settings | 404 page |
| --- | --- |
| ![Profile](screenshots/05-profile.png) | ![404 page](screenshots/06-not-found.png) |

| Mobile view |
| --- |
| ![Mobile doctors list](screenshots/07-doctors-mobile.png) |

---

## Technologies used

| Technology | Purpose |
| --- | --- |
| React 18 + Vite | UI and build tool |
| React Router 6 (Data mode) | Routing, dynamic params, lazy routes, 404 |
| Axios | REST API requests |
| React Hook Form | Booking, reschedule, and profile forms + validation |
| Zustand (`persist`) | Favorites, theme, and profile global state |
| json-server | Local fake REST API from `db.json` |
| Plain CSS (variables) | Responsive UI + light/dark theme without mixing UI libraries |

---

## Project structure

```
├── db.json                  # json-server database (doctors + appointments)
├── public/
│   ├── avatars/             # Local doctor avatar SVGs
│   ├── favicon.svg
│   └── _redirects           # SPA fallback for Netlify
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── Layout.jsx
│   │   ├── DoctorCard.jsx
│   │   ├── AppointmentCard.jsx
│   │   ├── ConfirmDialog.jsx
│   │   ├── RescheduleModal.jsx
│   │   ├── Feedback.jsx     # Loader, error, empty, skeleton states
│   │   └── ToastProvider.jsx
│   ├── pages/
│   │   ├── DoctorsPage.jsx
│   │   ├── DoctorDetailsPage.jsx
│   │   ├── BookAppointmentPage.jsx
│   │   ├── AppointmentsPage.jsx
│   │   ├── ProfilePage.jsx
│   │   └── NotFoundPage.jsx
│   ├── services/
│   │   └── api.js           # Axios instance + API functions
│   ├── stores/
│   │   └── useAppStore.js   # Zustand store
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
├── vite.config.js
└── README.md
```

---

## Routes

| Route | Page |
| --- | --- |
| `/` | Home / Doctors list (search + filters) |
| `/doctors/:id` | Doctor Details |
| `/appointments/new` | Book Appointment (`?doctorId=` and `?time=` supported) |
| `/appointments` | My Appointments (tabs, reschedule, cancel) |
| `/profile` | Profile & Settings |
| `*` | 404 Not Found |

---

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the API (json-server)

```bash
npm run api
```

This starts `json-server` on **http://localhost:5000** using `db.json` (resources: `/doctors` and `/appointments`).

### 3. Start the React app

In a second terminal:

```bash
npm run dev
```

Open **http://127.0.0.1:5173**.

Or start both together:

```bash
npm start
```

### 4. Build for production

```bash
npm run build
npm run preview
```

---

## Environment variables

Copy `.env.example` to `.env` if you need a different API URL:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000` | Base URL of the REST API |

No secrets or API keys are stored in this repository.

---

## API endpoints (json-server)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/doctors` | List all doctors |
| `GET` | `/doctors/:id` | Get one doctor |
| `GET` | `/appointments` | List all appointments |
| `POST` | `/appointments` | Create an appointment |
| `PUT` | `/appointments/:id` | Update / reschedule an appointment |
| `DELETE` | `/appointments/:id` | Cancel / delete an appointment |

Appointment object shape:

```json
{
  "id": "1",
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
  "createdAt": "2026-12-15T10:00:00.000Z"
}
```

---

## Notes on state and forms

- **Controlled input:** the doctor search field on the home page.
- **Uncontrolled input:** the optional "Referred by" field in the booking form, read with `useRef` on submit.
- **React Hook Form:** used for the booking form, the reschedule modal, and the profile form, with visible validation messages.
- **Zustand:** `favorites`, `theme`, and `profile`. All persisted under the `medicare-app-store` key in `localStorage`. Local UI state (filters, modals, loading flags) stays inside components.

---

## Deployment

The frontend can be deployed to Vercel, Netlify, Cloudflare Pages, or GitHub Pages.

- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` to a publicly reachable REST API (for example a hosted json-server, Retool, or Supabase) if the deployed app must work online. A local `json-server` on `localhost:5000` only works on the same machine.
- `public/_redirects` is included for Netlify SPA routing. For other hosts, configure a rewrite of all routes to `/index.html`.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run api` | Start json-server on port 5000 |
| `npm start` | Run API + dev server together |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build |
