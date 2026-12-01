import { useId } from 'react';
import { PawPrint } from 'lucide-react';

/** Read-only rating shown as paws. */
export function RatingPaws({ value, count, size = 16, className = '' }: { value: number; count?: number; size?: number; className?: string }) {
  if (count === 0) return <span className={`text-sm text-ink-700 ${className}`}>No PawStay reviews yet</span>;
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
        <span className="sr-only"> out of 5</span>
        {count !== undefined && <span className="font-normal text-ink-700"> ({count})</span>}
      </span>
    </span>
  );
}

/** Rating input: a radio group of 1-5 paws, fully keyboard accessible. */
export function RatingInput({ value, onChange, error }: { value: number; onChange: (v: number) => void; error?: string }) {
  const name = useId();
  const errorId = useId();
  const words = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="mb-1.5 text-sm font-bold">Your rating</legend>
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
              {i} {i === 1 ? 'paw' : 'paws'} - {words[i]}
            </span>
          </label>
        ))}
        <span className="ml-2 text-sm font-bold text-ink-700" aria-hidden>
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
