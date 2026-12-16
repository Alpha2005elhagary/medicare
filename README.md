# MediCare — Medical Booking App

A small, responsive medical appointment booking application built with **React** for the ITI Menofya DotNet Belts React project.

Patients can browse doctors, search and filter by specialty, view doctor details, book an appointment, and manage (reschedule or cancel) their appointments. The default API is a local `json-server` REST API called with **Axios**. An optional **Firebase Firestore** backend is included as a bonus so the deployed app can work online without a local server.

---

## Features

### Core requirements

- **Doctors list** fetched from the API (Axios + `json-server` by default, or Firebase Firestore when configured).
- **12 doctors** with search by name using a **controlled input** and debounced filtering.
- **Filter by specialty** + **Favorites only** filter.
- **Sorting** for doctors (name, highest rated, most experienced, lowest fee) and **pagination** (6 doctors per page).
- **Favorite doctors** stored in a global Zustand store and persisted in `localStorage`.
- **Doctor details page** at `/doctors/:id` (dynamic route parameter) with bio, working days, time slots, fee, and rating.
- **Book appointment form** built with **React Hook Form** and full validation:
  - patient name, email, phone, doctor, date, and time are required
  - email format validation
  - phone format validation
  - date must be today or in the future
  - time slots update based on the selected doctor
- **Uncontrolled input example** using `useRef` (`Referred by` field in the booking form).
- **Appointments CRUD**:
  - **Create** — `POST /appointments` (or Firestore `addDoc`) after RHF validation
  - **Read** — `GET /appointments?userId=<email>` (or Firestore query `where('userId', '==', email)`) filtered to the signed-in account, with All / Upcoming / Past tabs, sorting, and pagination (4 per page)
  - **Update / Reschedule** — modal form + `PUT /appointments/:id` (or Firestore `updateDoc`)
  - **Delete / Cancel** — confirmation dialog + `DELETE /appointments/:id` (or Firestore `deleteDoc`)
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

- **Firebase Firestore** hosted backend option, with rules file, CLI config, and seed script
- **Firebase Authentication (Email/Password)** in Firebase mode: sign in, sign up, one-click demo account, sign out, protected routes, and accounts that work on any device. (A local `localStorage` fallback is used when Firebase is not configured.)
- **Per-account appointments**: every account sees only its own bookings. A new account starts with an empty appointments page and can then book its first visit; the demo account has 5 sample appointments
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

You can also press **Use Demo Account** on the login page, or create your own account from the Register page. In Firebase mode, all accounts (including the demo account) are stored in **Firebase Authentication → Users** and work on any device.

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
| React Router 6 (Data mode) | Routing, dynamic params, nested protected routes, lazy routes, 404 |
| Axios | REST API requests to the local `json-server` |
| React Hook Form | Booking, reschedule, login, register, and profile forms + validation |
| Zustand (`persist`) | Favorites, theme, profile, and auth state |
| json-server | Local fake REST API from `db.json` |
| Firebase Firestore (optional bonus) | Hosted database for the deployed app |
| Firebase Authentication (optional bonus) | Email/Password sign up and sign in in Firebase mode |
| Web Crypto SHA-256 | Local password hashing for the offline auth fallback |
| Plain CSS (variables) | Responsive UI + light/dark theme without mixing UI libraries |

---

## Project structure

```
├── db.json                      # json-server database (12 doctors + 5 demo-account sample appointments)
├── .firebaserc                  # Firebase project alias
├── firebase.json                # Firebase CLI config (Firestore rules + Hosting)
├── firebase/
│   └── firestore.rules          # Firestore security rules for the bonus backend
├── scripts/
│   └── seed-firebase.mjs        # Uploads db.json data to Firestore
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
│   │   ├── api.js               # Axios + Firestore API functions
│   │   └── firebase.js          # Firebase app / Firestore / Auth initialization
│   ├── stores/
│   │   ├── useAppStore.js       # Favorites, theme, profile
│   │   └── useAuthStore.js      # Firebase Authentication (local fallback)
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

### 1. Install dependencies

```bash
npm install
```

### 2. Start the local API (json-server)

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

Copy `.env.example` to `.env` if you want to change the API URL or enable Firebase:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000` | Base URL of the local REST API |
| `VITE_FIREBASE_API_KEY` | — | Firebase web app config value |
| `VITE_FIREBASE_AUTH_DOMAIN` | — | Firebase web app config value |
| `VITE_FIREBASE_PROJECT_ID` | — | Firebase web app config value |
| `VITE_FIREBASE_STORAGE_BUCKET` | — | Firebase web app config value |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | — | Firebase web app config value |
| `VITE_FIREBASE_APP_ID` | — | Firebase web app config value |

`.env` is ignored by Git and is **not** included in the submission ZIP. Only `.env.example` (without values) is included.

---

## Firebase Firestore backend (bonus)

The app automatically uses Firestore when the Firebase values are set, and falls back to local `json-server` when they are empty.

1. Open the Firebase project, then **Project settings → Your apps → Web app** and copy the `firebaseConfig` values.
2. In **Firestore Database**, create the database (Native mode) and publish rules from [`firebase/firestore.rules`](firebase/firestore.rules):
   ```
   match /doctors/{doctorId} { allow read, write: if true; }
   match /appointments/{appointmentId} { allow read, write: if true; }
   ```
3. Put the config values in `.env`:
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
4. Upload the 12 doctors and 5 demo-account sample appointments from `db.json` to Firestore:
   ```bash
   npm run seed:firebase
   ```
   The rules can also be deployed from the CLI after `firebase login`:
   ```bash
   npm run deploy:rules
   ```
5. Run `npm run dev` (no need to run `npm run api` in this mode). The footer shows **Backend: Firebase Firestore (hosted)**.
6. For a deployed build, add the same `VITE_FIREBASE_*` variables in the hosting dashboard before building.
7. **Firebase Hosting** is already configured in `firebase.json` (public folder `dist`, SPA rewrite to `/index.html`). After `firebase login`, deploy with `npm run deploy:hosting` (or `npm run deploy` to deploy Hosting and Firestore rules together). The build reads `.env` locally, so it uses Firestore when the values are present.

> The security rules above are intentionally open for this training demo (shared doctors collection + per-account filtering in the app layer). Do not use them for real patient data.

---

## Authentication (bonus)

When Firebase config values are present (`.env`), authentication uses **Firebase Authentication with Email/Password**:

- **Register** creates a real Firebase account with `createUserWithEmailAndPassword` and saves the full name as the account `displayName`.
- **Sign in** uses `signInWithEmailAndPassword`. The session is restored on reload by `onAuthStateChanged`, so signed-in users stay signed in and can log in from any browser or device.
- **Use Demo Account** signs in as `demo@medicare.app` / `demo1234`. The demo account exists in Firebase Authentication (if it is missing, the app creates it on first use).
- **Sign out** calls Firebase `signOut`.
- Accounts appear in **Firebase Console → Authentication → Users** (project `sublime-formula-461415-v7`).
- **Per-account appointments:** every booking stores `userId` (the signed-in account email), and the app fetches only appointments with that `userId`. A new account starts empty and sees only its own bookings; the demo account owns the 5 sample appointments.
- `/appointments`, `/appointments/new`, and `/profile` are protected routes.

### Enable Email/Password in Firebase Console

The Email/Password provider is already enabled for project `sublime-formula-461415-v7`. To enable it on another Firebase project:

1. Open **Firebase Console → Authentication → Sign-in method**.
2. Click **Email/Password**.
3. Turn on **Enable** and click **Save**.
4. Open **Authentication → Users** to see accounts after they register in the app.

### Offline fallback (no Firebase config)

When the `VITE_FIREBASE_*` values are empty (local `json-server` mode), the app falls back to local authentication: accounts are stored in `localStorage` under `medicare-auth-store` and passwords are hashed with SHA-256 via Web Crypto. This fallback is for offline development only.

> Security rules are intentionally open for this training demo. Per-account appointment filtering is done in the app layer (the rules are open), so do not use it for real patient data.

---

## API endpoints (json-server)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/doctors` | List all doctors |
| `GET` | `/doctors/:id` | Get one doctor |
| `GET` | `/appointments?userId=<email>` | List appointments for one account |
| `POST` | `/appointments` | Create an appointment |
| `PUT` | `/appointments/:id` | Update / reschedule an appointment |
| `DELETE` | `/appointments/:id` | Cancel / delete an appointment |

Appointment object shape:

```json
{
  "id": "1",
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
  "createdAt": "2026-12-15T10:00:00.000Z"
}
```

---

## Notes on state and forms

- **Controlled input:** the doctor search field on the home page.
- **Uncontrolled input:** the optional "Referred by" field in the booking form, read with `useRef` on submit.
- **React Hook Form:** used for the booking form, the reschedule modal, the login/register forms, and the profile form, with visible validation messages.
- **Zustand:**
  - `medicare-app-store`: `favorites`, `theme`, and `profile` (persisted)
  - `medicare-auth-store`: `currentUser` (from Firebase Authentication) plus local fallback users in offline mode
  - Local UI state (filters, sorting, pagination, modals, loading flags) stays inside components.

---

## Deployment

**Live demo:** https://sublime-formula-461415-v7.web.app

The frontend can be deployed to Firebase Hosting, Vercel, Netlify, Cloudflare Pages, or GitHub Pages.

- Build command: `npm run build`
- Output directory: `dist`
- **Recommended for a fully working live app:** enable the Firebase Firestore backend and add the `VITE_FIREBASE_*` variables in the hosting dashboard. A local `json-server` on `localhost:5000` only works on the same machine.
- `public/_redirects` is included for Netlify SPA routing. For other hosts, configure a rewrite of all routes to `/index.html`.

### Firebase Hosting

`firebase.json` and `.firebaserc` are configured for the project (`sublime-formula-461415-v7`), with `dist` as the public folder and a single-page-app rewrite to `/index.html`.

```bash
firebase login
npm run deploy:hosting   # build + deploy Hosting only
npm run deploy           # build + deploy Hosting and Firestore rules
```

The local `.env` is used during `npm run build`, so the deployed app uses Firestore. Do not commit `.env`.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run api` | Start json-server on port 5000 |
| `npm start` | Run API + dev server together |
| `npm run seed:firebase` | Upload `db.json` data to Firestore (needs `.env`) |
| `npm run deploy:rules` | Deploy Firestore rules with Firebase CLI (needs `firebase login`) |
| `npm run deploy:hosting` | Build and deploy the app to Firebase Hosting |
| `npm run deploy` | Build and deploy Hosting + Firestore rules |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build |
