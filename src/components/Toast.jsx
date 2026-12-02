import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      onDismiss();
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div
        role="status"
        className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-xs shadow-2xl backdrop-blur-xl ${
          isError
            ? 'border-rose-500/40 bg-[#1B0E18]/95 text-rose-200'
            : 'border-emerald-500/40 bg-[#0A1E1E]/95 text-emerald-200'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        )}
        <span className="font-medium">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-2 rounded-md p-0.5 text-slate-400 hover:text-white"
          aria-label="Dismiss toast"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
