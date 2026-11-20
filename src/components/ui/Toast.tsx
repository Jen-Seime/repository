import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Sparkles, X, XCircle } from './Icons';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

type ToastListener = (toasts: ToastItem[]) => void;

let currentToasts: ToastItem[] = [];
const listeners = new Set<ToastListener>();

function emit() {
  listeners.forEach((listener) => listener([...currentToasts]));
}

function addToast(type: ToastType, title: string, description?: string) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  currentToasts = [...currentToasts, { id, type, title, description }];
  emit();

  setTimeout(() => {
    removeToast(id);
  }, 4200);
}

export function removeToast(id: string) {
  currentToasts = currentToasts.filter((t) => t.id !== id);
  emit();
}

export const toast = {
  success: (title: string, description?: string) => addToast('success', title, description),
  error: (title: string, description?: string) => addToast('error', title, description),
  info: (title: string, description?: string) => addToast('info', title, description),
};

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const handler: ToastListener = (next) => setItems(next);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      className="fixed bottom-3 left-3 right-3 sm:left-auto sm:bottom-5 sm:right-5 z-50 flex flex-col gap-2.5 sm:max-w-sm sm:w-full pointer-events-none"
      role="region"
      aria-label="Notifikasi sistem"
    >
      {items.map((item) => {
        const isSuccess = item.type === 'success';
        const isError = item.type === 'error';

        return (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 sm:p-4 shadow-lg backdrop-blur-sm transition-all ${
              isSuccess
                ? 'bg-white/95 border-emerald-200 text-slate-900'
                : isError
                  ? 'bg-white/95 border-rose-200 text-slate-900'
                  : 'bg-white/95 border-amber-300 text-slate-900'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {isSuccess ? (
                <CheckCircle2 size={18} className="text-emerald-600" />
              ) : isError ? (
                <XCircle size={18} className="text-rose-600" />
              ) : (
                <Sparkles size={18} className="text-amber-600" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 leading-snug">{item.title}</p>
              {item.description && (
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(item.id)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              aria-label="Tutup notifikasi"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function extractErrorMessage(error: unknown, fallback = 'Terjadi kesalahan pada server.'): string {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  if (typeof error === 'object') {
    const errObj = error as {
      response?: {
        data?: {
          message?: string;
          errors?: Record<string, string[]>;
        };
      };
      message?: string;
    };
    const apiData = errObj.response?.data;
    if (apiData?.errors) {
      const firstKey = Object.keys(apiData.errors)[0];
      if (firstKey && apiData.errors[firstKey]?.[0]) {
        return apiData.errors[firstKey][0];
      }
    }
    if (apiData?.message) {
      return apiData.message;
    }
    if (errObj.message) {
      return errObj.message;
    }
  }
  return fallback;
}

export { AlertCircle };
