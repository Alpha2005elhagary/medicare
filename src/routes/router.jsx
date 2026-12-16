import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/Layout';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        lazy: () => import('../pages/DoctorsPage'),
      },
      {
        path: 'doctors/:id',
        lazy: () => import('../pages/DoctorDetailsPage'),
      },
      {
        path: 'appointments',
        lazy: () => import('../pages/AppointmentsPage'),
      },
      {
        path: 'appointments/new',
        lazy: () => import('../pages/BookAppointmentPage'),
      },
      {
        path: 'profile',
        lazy: () => import('../pages/ProfilePage'),
      },
      {
        path: '*',
        lazy: () => import('../pages/NotFoundPage'),
      },
    ],
  },
]);

export default router;
