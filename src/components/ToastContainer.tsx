import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { cn } from '../utils/format';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto z-[80] flex flex-col gap-2 sm:max-w-sm sm:w-full pointer-events-none no-print">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cn(
            'pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg bg-white dark:bg-slate-900 transition-all',
            t.type === 'success' && 'border-emerald-200 dark:border-emerald-800/60',
            t.type === 'error' && 'border-red-200 dark:border-red-800/60',
            t.type === 'info' && 'border-blue-200 dark:border-blue-800/60'
          )}
        >
          {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
          {t.type === 'error' && <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />}
          {t.type === 'info' && <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t.title}</p>
            {t.description && (
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">{t.description}</p>
            )}
          </div>
          <button
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
