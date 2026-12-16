/**
 * Seed Firestore with the doctors and sample appointments from db.json.
 *
 * Usage:
 *   1. Copy .env.example to .env and fill the VITE_FIREBASE_* values.
 *   2. Make sure Firestore is created and the rules allow read/write
 *      (see firebase/firestore.rules).
 *   3. Run: npm run seed:firebase
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { initializeApp } from 'firebase/app';
import { doc, getFirestore, setDoc } from 'firebase/firestore';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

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
const seed = JSON.parse(readFileSync(join(root, 'db.json'), 'utf8'));

for (const doctor of seed.doctors) {
  const { id, ...data } = doctor;
  await setDoc(doc(db, 'doctors', String(id)), data);
}
console.log(`Seeded ${seed.doctors.length} doctors.`);

for (const appointment of seed.appointments) {
  const { id, ...data } = appointment;
  await setDoc(doc(db, 'appointments', String(id)), {
    status: 'confirmed',
    note: '',
    referredBy: '',
    createdAt: new Date().toISOString(),
    ...data,
  });
}
console.log(`Seeded ${seed.appointments.length} appointments.`);

process.exit(0);
