import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { Toast, ToastType } from '@/types';

interface ToastContextValue {
  toasts: Toast[];
  showToast: (message: string, type?: ToastType, title?: string, duration?: number) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info', title?: string, duration = 4500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message, duration }]);
      window.setTimeout(() => dismissToast(id), duration);
    },
    [dismissToast],
  );

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        style={{
          position: 'fixed',
          bottom: '1.25rem',
          right: '1.25rem',
          zIndex: 'var(--z-toast)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.625rem',
          maxWidth: 'min(420px, calc(100vw - 2rem))',
          pointerEvents: 'none',
        }}
      >
        {toasts.map((toast) => {
          const palette: Record<ToastType, { bg: string; border: string; accent: string; text: string }> = {
            success: { bg: '#ffffff', border: '#6ee7b7', accent: '#059669', text: '#065f46' },
            error:   { bg: '#ffffff', border: '#fca5a5', accent: '#dc2626', text: '#991b1b' },
            warning: { bg: '#ffffff', border: '#fcd34d', accent: '#d97706', text: '#92400e' },
            info:    { bg: '#ffffff', border: '#aae2e5', accent: '#007b83', text: '#005056' },
          };
          const c = palette[toast.type];
          return (
            <div
              key={toast.id}
              role={toast.type === 'error' ? 'alert' : 'status'}
              style={{
                pointerEvents: 'auto',
                background: c.bg,
                border: `1px solid ${c.border}`,
                borderLeft: `4px solid ${c.accent}`,
                borderRadius: '10px',
                padding: '0.875rem 1rem',
                boxShadow: 'var(--shadow-lg)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '0.75rem',
                animation: 'fadeIn 180ms ease both',
              }}
            >
              <div>
                {toast.title && (
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', color: c.text, marginBottom: '0.15rem' }}>
                    {toast.title}
                  </div>
                )}
                <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.45 }}>
                  {toast.message}
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Đóng thông báo"
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '1rem',
                  lineHeight: 1,
                  padding: '0.25rem',
                  minWidth: '28px',
                  minHeight: '28px',
                  borderRadius: '6px',
                }}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
