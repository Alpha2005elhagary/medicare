import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';

const router = createBrowserRouter(
  [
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
        path: 'login',
        lazy: () => import('../pages/LoginPage'),
      },
      {
        path: 'register',
        lazy: () => import('../pages/RegisterPage'),
      },
      {
        element: <ProtectedRoute />,
        children: [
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
        ],
      },
      {
        path: '*',
        lazy: () => import('../pages/NotFoundPage'),
      },
    ],
  },
  ],
  { future: { v7_startTransition: true, v7_relativeSplatPath: true } }
);

export default router;
