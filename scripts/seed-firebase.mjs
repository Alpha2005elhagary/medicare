/**
 * Seed Firestore with the MediCare doctors and the demo account's 5 sample
 * appointments (4 upcoming + 1 past, relative to today).
 *
 * Usage:
 *   1. Copy .env.example to .env and fill the VITE_FIREBASE_* values.
 *   2. Run: npm run seed:firebase
 */
import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { collection, doc, getDocs, getFirestore, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error(
    'Missing Firebase config. Add VITE_FIREBASE_* values to .env first (see .env.example).'
  );
  process.exit(1);
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const doctors = [
  ['Dr. Sarah Mitchell', 'Cardiology', 12, 4.9, 'Board-certified cardiologist focused on preventive heart care, hypertension management, and long-term cardiac health.', ['Mon', 'Wed', 'Fri'], ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM']],
  ['Dr. Omar Hassan', 'Dermatology', 8, 4.8, 'Dermatologist treating acne, eczema, and skin allergies with a gentle, evidence-based approach.', ['Sun', 'Tue', 'Thu'], ['10:00 AM', '12:30 PM', '04:00 PM']],
  ['Dr. Layla Nour', 'Pediatrics', 10, 4.9, 'Pediatrician who cares for newborns, children, and teens, with a special interest in childhood nutrition.', ['Mon', 'Tue', 'Thu'], ['09:30 AM', '01:00 PM', '03:30 PM']],
  ['Dr. James Carter', 'Orthopedics', 15, 4.7, 'Orthopedic surgeon helping patients recover from sports injuries, joint pain, and fractures.', ['Mon', 'Wed', 'Sat'], ['08:30 AM', '11:00 AM', '05:00 PM']],
  ['Dr. Aisha Rahman', 'Neurology', 9, 4.8, 'Neurologist experienced in migraine care, sleep disorders, and nerve pain assessment.', ['Tue', 'Thu', 'Sat'], ['10:00 AM', '02:30 PM', '06:00 PM']],
  ['Dr. Daniel Kim', 'General Medicine', 7, 4.6, 'Family physician providing routine checkups, vaccinations, and care for everyday health concerns.', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ['09:00 AM', '11:30 AM', '01:30 PM', '04:30 PM']],
  ['Dr. Mona Salah', 'Ophthalmology', 11, 4.8, 'Eye specialist offering vision checks, dry-eye treatment, and screening for eye diseases.', ['Sun', 'Wed', 'Thu'], ['09:00 AM', '12:00 PM', '03:00 PM']],
  ['Dr. Lucas Bennett', 'ENT', 6, 4.5, 'Ear, nose, and throat specialist treating sinus problems, hearing issues, and sore throats.', ['Tue', 'Fri', 'Sat'], ['10:30 AM', '01:30 PM', '04:00 PM']],
  ['Dr. Hana Farouk', 'Endocrinology', 9, 4.7, 'Endocrinologist helping patients manage diabetes, thyroid conditions, and hormonal health.', ['Sun', 'Mon', 'Wed'], ['09:00 AM', '11:30 AM', '03:00 PM']],
  ['Dr. Karim Adel', 'Gastroenterology', 13, 4.8, 'Gastroenterologist treating digestive issues, acid reflux, and liver health with a practical care plan.', ['Mon', 'Tue', 'Thu'], ['10:00 AM', '12:30 PM', '04:30 PM']],
  ['Dr. Nadia Salem', 'Psychiatry', 8, 4.9, 'Psychiatrist supporting anxiety, stress, sleep problems, and mood disorders with a compassionate approach.', ['Tue', 'Wed', 'Sat'], ['11:00 AM', '01:00 PM', '05:00 PM']],
  ['Dr. Youssef Tarek', 'Rheumatology', 10, 4.6, 'Rheumatologist focused on joint pain, arthritis, and autoimmune conditions.', ['Sun', 'Thu', 'Sat'], ['09:30 AM', '12:00 PM', '02:30 PM']],
];

const existingDoctors = await getDocs(collection(db, 'doctors'));
if (existingDoctors.size >= doctors.length) {
  console.log('Doctors already seeded (skipped).');
} else {
  try {
    for (let index = 0; index < doctors.length; index += 1) {
      const [name, specialty, experience, rating, description, workingDays, slots] = doctors[index];
      const id = index + 1;
      await setDoc(doc(db, 'doctors', String(id)), {
        name,
        specialty,
        avatar: `/avatars/doctor-${id}.svg`,
        experience,
        rating,
        description,
        workingDays,
        slots,
      });
    }
    console.log(`Seeded ${doctors.length} doctors.`);
  } catch (error) {
    if (error?.code === 'permission-denied') {
      console.error(
        'Doctors are read-only for clients. Add them from the Firebase Console (or temporarily allow doctor writes), then run the seed again.'
      );
      process.exit(1);
    }
    throw error;
  }
}

function addDays(days) {
  const now = new Date();
  now.setDate(now.getDate() + days);
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

const demoUserId = 'demo@medicare.app';
const demoPassword = 'demo1234';
const nowIso = new Date().toISOString();

// Appointments and booked slots are owner-only, so sign in as the demo account.
try {
  await signInWithEmailAndPassword(auth, demoUserId, demoPassword);
} catch (error) {
  if (error?.code === 'auth/user-not-found' || error?.code === 'auth/invalid-credential') {
    await createUserWithEmailAndPassword(auth, demoUserId, demoPassword);
  } else {
    throw error;
  }
}

const appointments = [
  { id: 'demo-1', patientName: 'Alex Morgan', email: 'alex.morgan@example.com', phone: '+20 100 123 4567', doctorId: 1, doctorName: 'Dr. Sarah Mitchell', specialty: 'Cardiology', date: addDays(2), time: '11:00 AM', note: 'Follow-up visit and blood pressure check.', referredBy: '', status: 'confirmed', createdAt: nowIso },
  { id: 'demo-2', patientName: 'Alex Morgan', email: 'alex.morgan@example.com', phone: '+20 100 123 4567', doctorId: 3, doctorName: 'Dr. Layla Nour', specialty: 'Pediatrics', date: addDays(5), time: '09:30 AM', note: 'Routine checkup for my daughter.', referredBy: '', status: 'confirmed', createdAt: nowIso },
  { id: 'demo-3', patientName: 'Jordan Lee', email: 'jordan.lee@example.com', phone: '+20 100 222 3344', doctorId: 6, doctorName: 'Dr. Daniel Kim', specialty: 'General Medicine', date: addDays(8), time: '11:30 AM', note: 'Annual checkup and blood test review.', referredBy: '', status: 'confirmed', createdAt: nowIso },
  { id: 'demo-4', patientName: 'Omar Tarek', email: 'omar.tarek@example.com', phone: '+20 100 444 5566', doctorId: 11, doctorName: 'Dr. Nadia Salem', specialty: 'Psychiatry', date: addDays(12), time: '01:00 PM', note: 'First consultation for stress and sleep.', referredBy: '', status: 'confirmed', createdAt: nowIso },
  { id: 'demo-5', patientName: 'Maya Ali', email: 'maya.ali@example.com', phone: '+20 100 333 4455', doctorId: 7, doctorName: 'Dr. Mona Salah', specialty: 'Ophthalmology', date: addDays(-8), time: '12:00 PM', note: 'Eye strain from long screen hours.', referredBy: '', status: 'confirmed', createdAt: nowIso },
];

function bookedSlotId(doctorId, date, time) {
  const cleanTime = String(time || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  return `${doctorId}_${date}_${cleanTime}`;
}

for (const { id, ...data } of appointments) {
  await setDoc(doc(db, 'appointments', id), { ...data, userId: demoUserId });
  await setDoc(doc(db, 'bookedSlots', bookedSlotId(data.doctorId, data.date, data.time)), {
    doctorId: data.doctorId,
    date: data.date,
    time: data.time,
    userId: demoUserId,
    appointmentId: id,
  });
}
console.log(`Seeded ${appointments.length} demo appointments and booked slots.`);

process.exit(0);
