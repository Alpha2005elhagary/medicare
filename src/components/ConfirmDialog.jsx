import { useEffect } from 'react';
import { Spinner } from './Feedback';

export default function ConfirmDialog({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, onClose, busy = false }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, busy]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim/50 backdrop-blur-sm p-xl"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div
        className="w-full max-w-md bg-surface border border-outline rounded-lg p-xl shadow-lg flex flex-col gap-md"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
      >
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-error-container text-on-error-container font-headline text-title-md">!</div>
        <h2 id="confirm-title" className="font-headline text-headline-sm text-on-surface">{title}</h2>
        <p id="confirm-message" className="font-body text-body-md text-on-surface-variant">{message}</p>
        <div className="flex justify-end gap-sm pt-md">
          <button type="button" className="px-md py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors" onClick={onClose} disabled={busy}>
            {cancelLabel}
          </button>
          <button type="button" className="inline-flex items-center gap-sm px-md py-sm rounded-md bg-error text-on-error font-body text-label-lg hover:opacity-90 transition-opacity" onClick={onConfirm} disabled={busy}>
            {busy && <Spinner small />}
            {busy ? 'Cancelling...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
