import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import router from './routes/router';
import { ToastProvider } from './components/ToastProvider';
import { PageLoader } from './components/Feedback';
import { useAuthStore } from './stores/useAuthStore';

export default function App() {
  useEffect(() => {
    useAuthStore.getState().restoreSession();
  }, []);

  return (
    <ToastProvider>
      <RouterProvider
        router={router}
        fallbackElement={<PageLoader label="Loading MediCare..." />}
      />
    </ToastProvider>
  );
}
