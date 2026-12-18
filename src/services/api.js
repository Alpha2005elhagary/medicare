import axios from 'axios';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseMode } from './firebase';
import { getAccessToken } from './tokenStore';
import { DAYS, todayISO } from '../utils/format';

export { isFirebaseMode };

export const DEMO_ACCOUNT = {
  name: 'Alex Morgan',
  email: 'demo@medicare.app',
  password: 'demo1234',
};

export const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5090/api'
).replace(/\/+$/, '');

/**
 * Axios client for the MediCare ASP.NET Core API (used when VITE_BACKEND=api
 * or when no Firebase config is present).
 * Every request carries the JWT access token when the user is signed in.
 */
export const httpClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

httpClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getApiBaseUrl = () => API_URL;

/* ---------- Helpers ---------- */

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

function toApiUser(user, fallbackName = '') {
  const email = normalizeEmail(user?.email);
  const fallback =
    email
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase()) || 'Patient';
  return {
    uid: user?.uid || email,
    name: user?.displayName || user?.name || fallbackName || fallback,
    email,
  };
}

async function firebaseSession(user, fallbackName = '') {
  const token = await user.getIdToken();
  return { token, user: toApiUser(user, fallbackName) };
}

function dayNameFor(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '' : DAYS[date.getDay()];
}

/* ---------- Auth ---------- */

export const registerUser = async ({ fullName, email, password }) => {
  if (!isFirebaseMode) {
    const { data } = await httpClient.post('/auth/register', {
      fullName,
      email,
      password,
    });
    return data;
  }
  const normalizedEmail = normalizeEmail(email);
  const name = fullName.trim();
  const credential = await createUserWithEmailAndPassword(
    auth,
    normalizedEmail,
    password
  );
  try {
    await updateProfile(credential.user, { displayName: name });
  } catch {
    // The name is still kept in the local session and profile.
  }
  return firebaseSession(credential.user, name);
};

export const loginUser = async ({ email, password }) => {
  if (!isFirebaseMode) {
    const { data } = await httpClient.post('/auth/login', { email, password });
    return data;
  }
  const credential = await signInWithEmailAndPassword(
    auth,
    normalizeEmail(email),
    password
  );
  return firebaseSession(credential.user);
};

const MISSING_DEMO_CODES = [
  'auth/invalid-credential',
  'auth/invalid-login-credentials',
  'auth/user-not-found',
  'auth/wrong-password',
];

export const demoLogin = async () => {
  if (!isFirebaseMode) {
    const { data } = await httpClient.post('/auth/demo');
    return data;
  }
  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      DEMO_ACCOUNT.email,
      DEMO_ACCOUNT.password
    );
    return firebaseSession(credential.user, DEMO_ACCOUNT.name);
  } catch (error) {
    if (!MISSING_DEMO_CODES.includes(error?.code)) throw error;
    const credential = await createUserWithEmailAndPassword(
      auth,
      DEMO_ACCOUNT.email,
      DEMO_ACCOUNT.password
    );
    try {
      await updateProfile(credential.user, { displayName: DEMO_ACCOUNT.name });
    } catch {
      // The name is still kept in the local session and profile.
    }
    return firebaseSession(credential.user, DEMO_ACCOUNT.name);
  }
};

export const fetchCurrentUser = async () => {
  if (!isFirebaseMode) {
    const { data } = await httpClient.get('/auth/me');
    return data;
  }
  if (auth?.authStateReady) {
    await auth.authStateReady();
  }
  if (!auth?.currentUser) {
    const error = new Error('Not signed in.');
    error.status = 401;
    throw error;
  }
  return toApiUser(auth.currentUser);
};

export const signOutUser = async () => {
  if (isFirebaseMode && auth) {
    await firebaseSignOut(auth);
  }
};

/* ---------- Doctors ---------- */

function mapDoctorDoc(snapshot) {
  const data = snapshot.data() || {};
  const numericId = Number(snapshot.id);
  return {
    id: Number.isNaN(numericId) ? snapshot.id : numericId,
    name: data.name || '',
    specialty: data.specialty || '',
    avatar: data.avatar || '',
    experience: Number(data.experience) || 0,
    rating: Number(data.rating) || 0,
    description: data.description || '',
    workingDays: data.workingDays || [],
    slots: data.slots || [],
  };
}

export const fetchDoctors = async () => {
  if (!isFirebaseMode) {
    const { data } = await httpClient.get('/doctors');
    return data;
  }
  const snapshot = await getDocs(collection(db, 'doctors'));
  return snapshot.docs
    .map(mapDoctorDoc)
    .sort((a, b) => Number(a.id) - Number(b.id));
};

export const fetchDoctorById = async (id) => {
  if (!isFirebaseMode) {
    const { data } = await httpClient.get(`/doctors/${id}`);
    return data;
  }
  const snapshot = await getDoc(doc(db, 'doctors', String(id)));
  return snapshot.exists() ? mapDoctorDoc(snapshot) : null;
};

/* ---------- Appointments (always limited to the signed-in account) ---------- */

function mapAppointmentDoc(snapshot) {
  const data = snapshot.data() || {};
  const numericDoctorId = Number(data.doctorId);
  return {
    id: String(snapshot.id),
    patientName: data.patientName || '',
    email: data.email || '',
    phone: data.phone || '',
    doctorId:
      data.doctorId === undefined || data.doctorId === null
        ? null
        : Number.isNaN(numericDoctorId)
          ? data.doctorId
          : numericDoctorId,
    doctorName: data.doctorName || '',
    specialty: data.specialty || '',
    date: data.date || '',
    time: data.time || '',
    note: data.note || '',
    referredBy: data.referredBy || '',
    status: data.status || 'confirmed',
    createdAt: data.createdAt || '',
    userId: data.userId || '',
  };
}

function firebaseUserId() {
  const user = auth?.currentUser;
  if (!user) {
    throw new Error('Please sign in to manage appointments.');
  }
  return normalizeEmail(user.email);
}

export const fetchAppointments = async () => {
  if (!isFirebaseMode) {
    const { data } = await httpClient.get('/appointments');
    return data;
  }
  if (!auth?.currentUser) return [];
  const appointmentsQuery = query(
    collection(db, 'appointments'),
    where('userId', '==', firebaseUserId())
  );
  const snapshot = await getDocs(appointmentsQuery);
  return snapshot.docs.map(mapAppointmentDoc);
};

/** Checks the API booking rules against the doctor data. */
async function assertDoctorSlot({ doctorId, date, time }) {
  if (date < todayISO()) {
    throw new Error('Please choose today or a future date.');
  }
  const doctorSnap = await getDoc(doc(db, 'doctors', String(doctorId)));
  if (doctorSnap.exists()) {
    const doctor = doctorSnap.data() || {};
    const workingDays = doctor.workingDays || [];
    if (workingDays.length && !workingDays.includes(dayNameFor(date))) {
      throw new Error(`${doctor.name} works on ${workingDays.join(', ')}`);
    }
    const slots = doctor.slots || [];
    const matchedSlot = slots.find(
      (slot) => slot.toLowerCase() === String(time).trim().toLowerCase()
    );
    if (slots.length && !matchedSlot) {
      throw new Error('Please choose one of the doctor\'s available time slots.');
    }
  }
}

/**
 * Booked slots live in a separate collection so that signed-in patients can
 * check availability without reading other patients' appointments. Each slot
 * doc stores only the doctor, date, time, and the owner email (for rules).
 */
function bookedSlotId(doctorId, date, time) {
  const cleanTime = String(time || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  return `${doctorId}_${date}_${cleanTime}`;
}

function bookedSlotRef(doctorId, date, time) {
  return doc(db, 'bookedSlots', bookedSlotId(doctorId, date, time));
}

const SLOT_TAKEN_MESSAGE =
  'This time slot is already booked. Please choose another time.';

export const createAppointment = async (payload) => {
  if (!isFirebaseMode) {
    const { data } = await httpClient.post('/appointments', payload);
    return data;
  }
  const userId = firebaseUserId();
  const doctorId = Number(payload.doctorId);
  if (Number.isNaN(doctorId)) {
    throw new Error('Please select a valid doctor.');
  }
  await assertDoctorSlot({
    doctorId,
    date: payload.date,
    time: payload.time,
  });

  let doctorName = payload.doctorName || '';
  let specialty = payload.specialty || '';
  if (!doctorName || !specialty) {
    const doctorSnap = await getDoc(doc(db, 'doctors', String(doctorId)));
    if (doctorSnap.exists()) {
      const doctor = doctorSnap.data() || {};
      doctorName = doctorName || doctor.name || '';
      specialty = specialty || doctor.specialty || '';
    }
  }

  const appointment = {
    userId,
    patientName: (payload.patientName || '').trim(),
    email: (payload.email || '').trim(),
    phone: (payload.phone || '').trim(),
    doctorId,
    doctorName,
    specialty,
    date: payload.date,
    time: payload.time,
    note: (payload.note || '').trim(),
    referredBy: (payload.referredBy || '').trim(),
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };

  const appointmentRef = doc(collection(db, 'appointments'));
  const newSlotRef = bookedSlotRef(doctorId, payload.date, payload.time);

  await runTransaction(db, async (transaction) => {
    const slotSnap = await transaction.get(newSlotRef);
    if (slotSnap.exists()) {
      throw new Error(SLOT_TAKEN_MESSAGE);
    }
    transaction.set(appointmentRef, appointment);
    transaction.set(newSlotRef, {
      doctorId,
      date: payload.date,
      time: payload.time,
      userId,
      appointmentId: appointmentRef.id,
    });
  });

  return { ...appointment, id: appointmentRef.id };
};

export const updateAppointment = async (id, payload) => {
  if (!isFirebaseMode) {
    const { data } = await httpClient.put(`/appointments/${id}`, payload);
    return data;
  }
  const userId = firebaseUserId();
  const ref = doc(db, 'appointments', String(id));
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    throw new Error('Appointment not found.');
  }
  const current = snapshot.data() || {};
  if (normalizeEmail(current.userId) !== userId) {
    throw new Error('Appointment not found.');
  }

  const doctorId = Number(current.doctorId);
  const changes = {
    date: payload.date ?? current.date,
    time: payload.time ?? current.time,
    note: payload.note ?? current.note ?? '',
    status: 'confirmed',
  };
  await assertDoctorSlot({
    doctorId,
    date: changes.date,
    time: changes.time,
  });

  const oldSlotRef = bookedSlotRef(doctorId, current.date, current.time);
  const newSlotRef = bookedSlotRef(doctorId, changes.date, changes.time);
  const sameSlot = oldSlotRef.path === newSlotRef.path;

  await runTransaction(db, async (transaction) => {
    const refSnap = await transaction.get(ref);
    if (!refSnap.exists()) {
      throw new Error('Appointment not found.');
    }
    // All reads must happen before any write inside a transaction.
    const oldSlotSnap = sameSlot ? null : await transaction.get(oldSlotRef);
    const newSlotSnap = sameSlot ? null : await transaction.get(newSlotRef);

    if (newSlotSnap && newSlotSnap.exists()) {
      const slotData = newSlotSnap.data() || {};
      if (String(slotData.appointmentId) !== String(snapshot.id)) {
        throw new Error(SLOT_TAKEN_MESSAGE);
      }
    }

    transaction.update(ref, changes);
    if (!sameSlot) {
      if (
        oldSlotSnap &&
        oldSlotSnap.exists() &&
        String((oldSlotSnap.data() || {}).appointmentId) === String(snapshot.id)
      ) {
        transaction.delete(oldSlotRef);
      }
      transaction.set(newSlotRef, {
        doctorId,
        date: changes.date,
        time: changes.time,
        userId,
        appointmentId: snapshot.id,
      });
    }
  });

  const merged = {
    id: snapshot.id,
    data: () => ({ ...current, ...changes }),
  };
  return mapAppointmentDoc(merged);
};

export const deleteAppointment = async (id) => {
  if (!isFirebaseMode) {
    await httpClient.delete(`/appointments/${id}`);
    return;
  }
  const userId = firebaseUserId();
  const ref = doc(db, 'appointments', String(id));
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) return;
  const current = snapshot.data() || {};
  if (normalizeEmail(current.userId) !== userId) {
    throw new Error('Appointment not found.');
  }

  const slotRef = bookedSlotRef(Number(current.doctorId), current.date, current.time);

  await runTransaction(db, async (transaction) => {
    const refSnap = await transaction.get(ref);
    const slotSnap = await transaction.get(slotRef);

    if (refSnap.exists()) {
      transaction.delete(ref);
    }
    if (
      slotSnap.exists() &&
      String((slotSnap.data() || {}).appointmentId) === String(snapshot.id)
    ) {
      transaction.delete(slotRef);
    }
  });
};

export default httpClient;
