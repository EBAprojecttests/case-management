import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

type ToastType = 'success' | 'error' | 'warning' | 'info';
interface Toast { id: string; type: ToastType; message: string; duration?: number; }
interface ToastContextValue {
  toast: (msg: string, type?: ToastType, duration?: number) => void;
  success: (msg: string) => void;
  error: (msg: string) => void;
  warning: (msg: string) => void;
  info: (msg: string) => void;
}

const ToastCtx = createContext<ToastContextValue | null>(null);
export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error('useToast must be inside ToastProvider');
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: string) => setToasts(p => p.filter(t => t.id !== id)), []);
  const toast = useCallback((message: string, type: ToastType = 'info', duration = 4500) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(p => [...p.slice(-4), { id, type, message, duration }]);
    if (duration > 0) setTimeout(() => dismiss(id), duration);
  }, [dismiss]);
  const success = useCallback((m: string) => toast(m, 'success'), [toast]);
  const error   = useCallback((m: string) => toast(m, 'error', 6000), [toast]);
  const warning = useCallback((m: string) => toast(m, 'warning', 5000), [toast]);
  const info    = useCallback((m: string) => toast(m, 'info'), [toast]);

  const bg: Record<ToastType, string> = {
    success: 'border-green-300 text-green-900 dark:border-green-700 dark:text-green-100',
    error:   'border-red-300 text-red-900 dark:border-red-700 dark:text-red-100',
    warning: 'border-amber-300 text-amber-900 dark:border-amber-600 dark:text-amber-100',
    info:    'border-indigo-300 text-indigo-900 dark:border-indigo-600 dark:text-indigo-100',
  };
  const icons: Record<ToastType, string> = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };

  return (
    <ToastCtx.Provider value={{ toast, success, error, warning, info }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none"
        style={{ maxWidth: '360px' }}
      >
        {toasts.map(t => (
          <div
            key={t.id}
            role="alert"
            className={`card card-sm pointer-events-auto flex items-start gap-3 border-l-4 shadow-md font-mono text-sm leading-snug animate-fade-in ${bg[t.type]}`}
          >
            <span aria-hidden="true" className="shrink-0 mt-0.5 font-bold text-base">{icons[t.type]}</span>
            <span className="flex-1 font-medium">{t.message}</span>
            <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="shrink-0 opacity-60 hover:opacity-100 text-lg leading-none">×</button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

interface ConfirmDialogProps {
  open: boolean; title: string; message: string;
  confirmLabel?: string; cancelLabel?: string; destructive?: boolean;
  onConfirm: () => void; onCancel: () => void;
}
export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', destructive = false, onConfirm, onCancel }: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); if (e.key === 'Enter') onConfirm(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onConfirm, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}
      role="dialog" aria-modal="true" aria-labelledby="confirm-dlg-title">
      <div className="bg-white border border-slate-300 rounded-xl shadow-2xl p-6 w-full max-w-sm font-mono">
        <h3 id="confirm-dlg-title" className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-2">{title}</h3>
        <p className="text-sm text-slate-600 leading-relaxed mb-5">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="px-4 py-2 text-sm font-bold border border-slate-300 hover:bg-slate-50 rounded transition-all">{cancelLabel}</button>
          <button onClick={onConfirm} className={`px-4 py-2 text-sm font-bold rounded transition-all ${destructive ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-slate-900 hover:bg-slate-800 text-white'}`}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
