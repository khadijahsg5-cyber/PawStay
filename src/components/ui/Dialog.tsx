import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '@/i18n';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  /** "drawer" slides in from the side (used for filters on small screens). */
  variant?: 'center' | 'drawer';
  size?: 'sm' | 'md' | 'lg';
  /** Optional illustration shown above the title. */
  art?: ReactNode;
}

/**
 * Accessible modal built on the native <dialog> element:
 * - showModal() traps focus and makes the rest of the page inert,
 * - Escape closes it, focus returns to the element that opened it,
 * - it is labelled by its title for screen readers.
 * Children only render while open, so forms reset each time.
 */
export function Dialog({ open, onClose, title, description, children, variant = 'center', size = 'md', art }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);
  const titleId = useId();
  const descId = useId();
  const { t } = useI18n();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current = document.activeElement;
      dialog.showModal();
      document.documentElement.style.overflow = 'hidden';
    } else if (!open && dialog.open) {
      dialog.close();
    }
    if (!open) {
      document.documentElement.style.overflow = '';
      if (opener.current instanceof HTMLElement) opener.current.focus();
    }
  }, [open]);

  useEffect(() => () => void (document.documentElement.style.overflow = ''), []);

  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // A click on the backdrop targets the <dialog> element itself.
        if (e.target === ref.current) onClose();
      }}
      className={
        variant === 'drawer'
          ? 'pawstay-drawer m-0 ms-auto h-dvh max-h-none w-full max-w-md bg-cream p-0 text-ink-900'
          : `pawstay-dialog w-[calc(100%-2rem)] ${widths[size]} rounded-[2rem] bg-cream p-0 text-ink-900`
      }
    >
      {open && (
        <div className={`relative ${variant === 'drawer' ? 'flex h-full flex-col' : ''}`}>
          <header className="flex items-start gap-4 border-b-2 border-blush-100 px-6 pt-6 pb-4">
            <div className="flex-1">
              {art && <div className="mb-3">{art}</div>}
              <h2 id={titleId} className="text-2xl">
                {title}
              </h2>
              {description && (
                <div id={descId} className="mt-1 text-sm text-ink-700">
                  {description}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-ink-700 transition hover:bg-blush-100 hover:text-ink-900"
              aria-label={t('common.closeDialog')}
            >
              <X aria-hidden size={20} />
            </button>
          </header>
          <div className={`px-6 py-5 ${variant === 'drawer' ? 'flex-1 overflow-y-auto' : 'max-h-[75dvh] overflow-y-auto'}`}>{children}</div>
        </div>
      )}
    </dialog>
  );
}
