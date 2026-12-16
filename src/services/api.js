import axios from 'axios';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseMode } from './firebase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export { isFirebaseMode };

/**
 * Local backend (default): json-server through Axios.
 * Bonus backend: Firebase Firestore when VITE_FIREBASE_* values are present.
 */
const localApi = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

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
    fee: Number(data.fee) || 0,
    description: data.description || '',
    workingDays: data.workingDays || [],
    slots: data.slots || [],
  };
}

function mapAppointmentDoc(snapshot) {
  const data = snapshot.data() || {};
  return {
    id: String(snapshot.id),
    patientName: data.patientName || '',
    email: data.email || '',
    phone: data.phone || '',
    doctorId: data.doctorId === undefined ? null : Number(data.doctorId),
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

/* ---------- Doctors ---------- */

export const fetchDoctors = async () => {
  if (isFirebaseMode) {
    const snapshot = await getDocs(collection(db, 'doctors'));
    return snapshot.docs
      .map(mapDoctorDoc)
      .sort((a, b) => Number(a.id) - Number(b.id));
  }
  const { data } = await localApi.get('/doctors');
  return data;
};

export const fetchDoctorById = async (id) => {
  if (isFirebaseMode) {
    const snapshot = await getDoc(doc(db, 'doctors', String(id)));
    return snapshot.exists() ? mapDoctorDoc(snapshot) : null;
  }
  const { data } = await localApi.get(`/doctors/${id}`);
  return data;
};

/* ---------- Appointments ---------- */

export const fetchAppointments = async (userId) => {
  if (!userId) return [];
  if (isFirebaseMode) {
    const appointmentsQuery = query(
      collection(db, 'appointments'),
      where('userId', '==', userId)
    );
    const snapshot = await getDocs(appointmentsQuery);
    return snapshot.docs.map(mapAppointmentDoc);
  }
  const { data } = await localApi.get('/appointments', { params: { userId } });
  return data;
};

export const createAppointment = async (payload) => {
  if (isFirebaseMode) {
    const docRef = await addDoc(collection(db, 'appointments'), payload);
    return { ...payload, id: docRef.id };
  }
  const { data } = await localApi.post('/appointments', payload);
  return data;
};

export const updateAppointment = async (id, payload) => {
  if (isFirebaseMode) {
    const { id: _ignoredId, ...data } = payload;
    await updateDoc(doc(db, 'appointments', String(id)), data);
    return { ...data, id: String(id) };
  }
  const { data } = await localApi.put(`/appointments/${id}`, payload);
  return data;
};

export const deleteAppointment = async (id) => {
  if (isFirebaseMode) {
    await deleteDoc(doc(db, 'appointments', String(id)));
    return null;
  }
  const { data } = await localApi.delete(`/appointments/${id}`);
  return data;
};

export default localApi;
