import type { ReactNode } from 'react';
import { Heart } from 'lucide-react';
import { useI18n } from '@/i18n';

/** Empty state with an illustration, message and optional action. */
export function EmptyState({ art, title, children, action }: { art: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[var(--radius-blob)] bg-blush-50 px-6 py-12 text-center">
      <div className="w-40">{art}</div>
      <h3 className="heading-playful text-2xl">
        {title}
        <span className="dot">.</span>
      </h3>
      {children && <div className="max-w-md text-ink-700">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** Heart toggle for saving items. aria-pressed tells assistive tech the state. */
export function SaveToggle({ saved, onToggle, label, variant = 'icon' }: { saved: boolean; onToggle: () => void; label: string; variant?: 'icon' | 'button' }) {
  const { t } = useI18n();
  const text = saved ? t('common.save.remove', { name: label }) : t('common.save.add', { name: label });
  if (variant === 'button') {
    return (
      <button type="button" className="btn btn-ghost" aria-pressed={saved} onClick={onToggle}>
        <Heart aria-hidden size={18} className={`transition-transform ${saved ? 'heart-pop fill-coral-500 text-coral-500' : ''}`} />
        {saved ? t('common.save.saved') : t('common.save.save')}
        <span className="sr-only"> {label}</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={text}
      title={text}
      onClick={onToggle}
      className="grid size-10 place-items-center rounded-full bg-cream/90 text-ink-900 shadow-[var(--shadow-soft)] transition hover:scale-110"
    >
      <Heart aria-hidden size={20} className={saved ? 'heart-pop fill-coral-500 text-coral-500' : ''} />
    </button>
  );
}

/** Small honest label for fictional / simulated content. */
export function DemoBadge({ children }: { children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <span className="inline-flex items-center rounded-md border border-dashed border-ink-500 px-2 py-0.5 text-[11px] font-bold tracking-wide text-ink-700 uppercase">
      {children ?? t('common.demoBadge')}
    </span>
  );
}

/** Paw-print loading indicator. */
export function PawLoader({ label }: { label?: string }) {
  const { t } = useI18n();
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-10 text-coral-500">
      {[0, 1, 2, 3].map((i) => (
        <svg key={i} viewBox="0 0 24 24" className="paw-step size-6" style={{ animationDelay: `${i * 150}ms` }} aria-hidden>
          <ellipse cx="12" cy="16" rx="5" ry="4" fill="currentColor" />
          <circle cx="6" cy="10" r="2.2" fill="currentColor" />
          <circle cx="10" cy="7" r="2.2" fill="currentColor" />
          <circle cx="14" cy="7" r="2.2" fill="currentColor" />
          <circle cx="18" cy="10" r="2.2" fill="currentColor" />
        </svg>
      ))}
      <span className="sr-only">{label ?? t('common.loading')}</span>
    </div>
  );
}

export function SectionHeading({ eyebrow, title, children, id }: { eyebrow?: string; title: string; children?: ReactNode; id?: string }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="mb-2 text-sm font-extrabold tracking-wider text-coral-700 uppercase">{eyebrow}</p>}
      <h2 id={id} className="heading-playful text-4xl md:text-5xl">
        {title}
        <span className="dot">.</span>
      </h2>
      {children && <p className="mt-3 text-lg text-ink-700">{children}</p>}
    </div>
  );
}
