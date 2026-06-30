import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import type { Toast as ToastItem, ToastType } from '../../hooks/useToast';

const config: Record<
  ToastType,
  { icon: React.ReactNode; bg: string; text: string; border: string }
> = {
  success: {
    icon: <CheckCircle className="h-5 w-5 text-emerald-500" />,
    bg: 'bg-white',
    text: 'text-slate-900',
    border: 'border-emerald-200',
  },
  error: {
    icon: <XCircle className="h-5 w-5 text-red-500" />,
    bg: 'bg-white',
    text: 'text-slate-900',
    border: 'border-red-200',
  },
  warning: {
    icon: <AlertTriangle className="h-5 w-5 text-amber-500" />,
    bg: 'bg-white',
    text: 'text-slate-900',
    border: 'border-amber-200',
  },
  info: {
    icon: <Info className="h-5 w-5 text-blue-500" />,
    bg: 'bg-white',
    text: 'text-slate-900',
    border: 'border-blue-200',
  },
};

interface ToastItemProps {
  toast: ToastItem;
  onRemove: (id: string) => void;
}

function ToastItem({ toast, onRemove }: ToastItemProps) {
  const c = config[toast.type];
  return (
    <div
      className={[
        'flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg min-w-72 max-w-sm',
        c.bg,
        c.border,
      ].join(' ')}
      role="alert"
    >
      <span className="shrink-0 mt-0.5">{c.icon}</span>
      <p className={`text-sm flex-1 ${c.text}`}>{toast.message}</p>
      <button
        onClick={() => onRemove(toast.id)}
        className="shrink-0 text-slate-400 hover:text-slate-600 transition-colors"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onRemove: (id: string) => void;
}

export default function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  );
}
