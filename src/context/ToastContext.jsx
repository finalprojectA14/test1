import { createContext, useCallback, useMemo, useState } from 'react';
import { uid } from '../utils/helpers';

export const ToastContext = createContext(null);

const ICONS = { success: 'bi-check-circle-fill', error: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill' };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const push = useCallback((message, type = 'success') => {
    const id = uid('toast');
    setToasts((t) => [...t.slice(-3), { id, message, type }]);
    setTimeout(() => dismiss(id), 3800);
  }, [dismiss]);

  const api = useMemo(() => ({
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error'),
    info: (m) => push(m, 'info'),
  }), [push]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="tn-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`tn-toast tn-toast-${t.type}`}>
            <i className={`bi ${ICONS[t.type]}`} aria-hidden="true" />
            <span>{t.message}</span>
            <button type="button" className="btn-close btn-close-sm" aria-label="Dismiss" onClick={() => dismiss(t.id)} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
