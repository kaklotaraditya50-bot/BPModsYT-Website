import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

/* ------------------------------------------------------------------ toasts */
/* The site is static — no auth, no settings API. Toasts are the only bit of
   shared state left ("link copied" style feedback), so the provider renders
   its own UI here to avoid a circular import with components/.               */

const ToastContext = createContext(null);
let toastId = 0;
let pushRef = null;

/** Fire a toast from anywhere (no hook needed). */
export function toast(message, type = 'info') {
  if (pushRef) pushRef(message, type);
}

const TOAST_ICONS = { success: 'checkCircle', error: 'xCircle', info: 'info' };

function ToastIcon({ name }) {
  const paths = {
    checkCircle: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12.2 2.8 2.8L16 9" />
      </>
    ),
    xCircle: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5.5M12 7.8h.01" />
      </>
    ),
  };
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.info}
    </svg>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message, type = 'info') => {
      const id = ++toastId;
      setToasts((list) => [...list, { id, message, type }]);
      setTimeout(() => remove(id), 4000);
      return id;
    },
    [remove]
  );

  const value = useMemo(
    () => ({
      toasts,
      remove,
      success: (m) => push(m, 'success'),
      error: (m) => push(m, 'error'),
      info: (m) => push(m, 'info'),
    }),
    [toasts, push, remove]
  );

  pushRef = push;

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div className="toast-wrap" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast--${t.type}`}>
              <span className="toast__icon">
                <ToastIcon name={TOAST_ICONS[t.type] || 'info'} />
              </span>
              <span className="toast__text">{t.message}</span>
              <button className="toast__close" onClick={() => remove(t.id)} aria-label="Dismiss">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
