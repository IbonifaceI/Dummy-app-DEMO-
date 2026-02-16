import React, { createContext, ReactNode, useState, useContext } from 'react';

type ToastType = 'success' | 'error';

type ToastMessage = {
  id: string;
  type: ToastType;
  text: string;
};

const ToastContext = createContext<{
  showToast: (text: string, type?: ToastType) => void;
} | null>(null);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (text: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t, { id, type, text }]);
    setTimeout(() => setToasts(t => t.filter(toast => toast.id !== id)), 3000);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div style={{ position: 'fixed', top: 10, right: 10, zIndex: 9999 }}>
        {toasts.map(({ id, text, type }) => (
          <div
            key={id}
            style={{
              marginBottom: 8,
              padding: '10px 20px',
              borderRadius: 5,
              backgroundColor: type === 'success' ? 'green' : 'red',
              color: 'white',
              boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
              minWidth: 200,
            }}
          >
            {text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};