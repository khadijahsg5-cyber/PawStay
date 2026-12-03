import { useId } from 'react';
import { PawPrint } from 'lucide-react';
import { useI18n } from '@/i18n';
import { formatNumber } from '@/utils/format';

/** Read-only rating shown as paws. */
export function RatingPaws({ value, count, size = 16, className = '' }: { value: number; count?: number; size?: number; className?: string }) {
  const { t } = useI18n();
  if (count === 0) return <span className={`text-sm text-ink-700 ${className}`}>{t('common.rating.noReviews')}</span>;
  const rounded = Math.round(value);
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="inline-flex" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <PawPrint key={i} size={size} className={i <= rounded ? 'fill-coral-500 text-coral-500' : 'text-blush-300'} />
        ))}
      </span>
      <span className="text-sm font-bold">
        {value.toFixed(1)}
        <span className="sr-only">{t('common.rating.outOf5')}</span>
        {count !== undefined && <span className="font-normal text-ink-700"> ({formatNumber(count)})</span>}
      </span>
    </span>
  );
}

/** Rating input: a radio group of 1-5 paws, fully keyboard accessible. */
export function RatingInput({ value, onChange, error }: { value: number; onChange: (v: number) => void; error?: string }) {
  const name = useId();
  const errorId = useId();
  const { t } = useI18n();
  const words = ['', t('common.rating.poor'), t('common.rating.fair'), t('common.rating.good'), t('common.rating.veryGood'), t('common.rating.excellent')];
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="mb-1.5 text-sm font-bold">{t('common.rating.yourRating')}</legend>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <label key={i} className="cursor-pointer rounded-full p-1 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral-700">
            <input type="radio" name={name} value={i} checked={value === i} onChange={() => onChange(i)} className="sr-only" />
            <PawPrint
              aria-hidden
              size={30}
              className={`transition-transform duration-200 hover:scale-110 ${i <= value ? 'fill-coral-500 text-coral-500' : 'text-blush-300'}`}
            />
            <span className="sr-only">
              {t('common.rating.option', { paws: t('common.rating.paws', { count: i }), word: words[i]! })}
            </span>
          </label>
        ))}
        <span className="ms-2 text-sm font-bold text-ink-700" aria-hidden>
          {words[value]}
        </span>
      </div>
      {error && (
        <p id={errorId} className="mt-1 text-sm font-semibold text-danger-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}
