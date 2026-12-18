import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success') => {
      const id = ++idRef.current;
      setToasts((current) => [...current, { id, message, type }]);
      setTimeout(() => removeToast(id), 4000);
    },
    [removeToast]
  );

  const value = useMemo(() => ({ addToast }), [addToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-md right-md z-50 flex flex-col gap-sm" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast flex items-center gap-sm px-md py-sm rounded-md shadow-lg font-body text-body-sm text-on-primary ${
              toast.type === 'error'
                ? 'bg-error'
                : toast.type === 'info'
                  ? 'bg-secondary'
                  : 'bg-primary'
            }`}
          >
            <p className="flex-1">{toast.message}</p>
            <button
              type="button"
              className="inline-flex items-center justify-center w-6 h-6 rounded-full hover:bg-on-primary/20 transition-colors"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">close</span>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside a ToastProvider');
  }
  return context;
}
