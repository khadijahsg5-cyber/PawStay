import type { ReactNode } from 'react';
import { Dialog } from './Dialog';
import { useI18n } from '@/i18n';

/** "Are you sure?" dialog for destructive or important actions. */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel,
  destructive = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  destructive?: boolean;
}) {
  const { t } = useI18n();
  return (
    <Dialog open={open} onClose={onClose} title={title} size="sm">
      <div className="text-ink-700">{children}</div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          {t('common.keepIt')}
        </button>
        <button
          type="button"
          className={destructive ? 'btn bg-danger-700 text-cream hover:bg-ink-900' : 'btn btn-ink'}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}
