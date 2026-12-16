import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

/** Firebase mode is active when the essential Firestore config values exist. */
export const isFirebaseMode = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

const app = isFirebaseMode ? initializeApp(firebaseConfig) : null;

export const db = isFirebaseMode ? getFirestore(app) : null;

/** Firebase Authentication (Email/Password) is used in Firebase mode. */
export const auth = isFirebaseMode ? getAuth(app) : null;

export default app;
