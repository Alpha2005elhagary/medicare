import { RouterProvider } from 'react-router-dom';
import router from './routes/router';
import { ToastProvider } from './components/ToastProvider';
import { PageLoader } from './components/Feedback';

export default function App() {
  return (
    <ToastProvider>
      <RouterProvider
        router={router}
        fallbackElement={<PageLoader label="Loading MediCare..." />}
      />
    </ToastProvider>
  );
}
