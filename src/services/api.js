import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

export const fetchDoctors = async () => {
  const { data } = await api.get('/doctors');
  return data;
};

export const fetchDoctorById = async (id) => {
  const { data } = await api.get(`/doctors/${id}`);
  return data;
};

export const fetchAppointments = async () => {
  const { data } = await api.get('/appointments');
  return data;
};

export const createAppointment = async (payload) => {
  const { data } = await api.post('/appointments', payload);
  return data;
};

export const updateAppointment = async (id, payload) => {
  const { data } = await api.put(`/appointments/${id}`, payload);
  return data;
};

export const deleteAppointment = async (id) => {
  const { data } = await api.delete(`/appointments/${id}`);
  return data;
};

export default api;
