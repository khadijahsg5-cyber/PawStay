import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { CircleCheck, Info, TriangleExclamationPoint, X } from 'lucide-react';
import { useI18n } from '@/i18n';

type Tone = 'success' | 'info' | 'error';
interface Toast {
  id: number;
  message: string;
  tone: Tone;
}

const ToastContext = createContext<((message: string, tone?: Tone) => void) | null>(null);

let counter = 0;

/** Small, polite status messages (announced by screen readers via aria-live). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const { t } = useI18n();

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const show = useCallback(
    (message: string, tone: Tone = 'success') => {
      const id = ++counter;
      setToasts((t) => [...t.slice(-2), { id, message, tone }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  const icons = { success: CircleCheck, info: Info, error: TriangleExclamationPoint };

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((toast) => {
          const Icon = icons[toast.tone];
          return (
            <div
              key={toast.id}
              className={`toast-in pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold shadow-[var(--shadow-soft)] ${
                toast.tone === 'error' ? 'bg-danger-700 text-cream' : 'bg-ink-900 text-cream'
              }`}
            >
              <Icon aria-hidden size={18} className={toast.tone === 'success' ? 'text-mint-400' : 'text-coral-300'} />
              <span>{toast.message}</span>
              <button onClick={() => dismiss(toast.id)} className="ms-1 rounded-full p-1 hover:bg-white/10" aria-label={t('common.dismiss')}>
                <X size={14} aria-hidden />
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
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return useMemo(() => ctx, [ctx]);
}
