import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { useAppStore } from './stores/useAppStore';
import './styles.css';

// Apply the saved theme before the first paint to avoid a light flash.
document.documentElement.classList.toggle(
  'dark',
  useAppStore.getState().theme === 'dark'
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
