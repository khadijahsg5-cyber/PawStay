import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Check } from 'lucide-react';
import { useI18n } from '@/i18n';

/**
 * Form controls. Every control has a visible <label>, and errors/hints are
 * linked with aria-describedby so screen readers announce them.
 */

interface FieldShellProps {
  label: ReactNode;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  children: (ids: { inputId: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
  className?: string;
}

function FieldShell({ label, error, hint, optional, children, className = '' }: FieldShellProps) {
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();
  const { t } = useI18n();
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-bold text-ink-900">
        {label}
        {optional && <span className="ms-1 font-normal text-ink-500">{t('common.optional')}</span>}
      </label>
      {children({ inputId, describedBy, invalid: !!error })}
      {hint && !error && (
        <p id={hintId} className="mt-1 text-xs text-ink-700">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-sm font-semibold text-danger-700">
          {error}
        </p>
      )}
    </div>
  );
}

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'children'> & {
  label: ReactNode;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
};

export function TextField({ label, error, hint, optional, className, ...props }: TextFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} optional={optional} className={className}>
      {({ inputId, describedBy, invalid }) => (
        <input id={inputId} aria-describedby={describedBy} aria-invalid={invalid} className="field" {...props} />
      )}
    </FieldShell>
  );
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: ReactNode; error?: string; hint?: ReactNode; optional?: boolean };

export function TextArea({ label, error, hint, optional, className, ...props }: TextAreaProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} optional={optional} className={className}>
      {({ inputId, describedBy, invalid }) => (
        <textarea id={inputId} aria-describedby={describedBy} aria-invalid={invalid} className="field min-h-28 py-2.5" {...props} />
      )}
    </FieldShell>
  );
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & { label: ReactNode; error?: string; hint?: ReactNode; optional?: boolean };

export function SelectField({ label, error, hint, optional, className, children, ...props }: SelectFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} optional={optional} className={className}>
      {({ inputId, describedBy, invalid }) => (
        <select id={inputId} aria-describedby={describedBy} aria-invalid={invalid} className="field appearance-auto" {...props}>
          {children}
        </select>
      )}
    </FieldShell>
  );
}

/** Checkbox styled as a toggle chip. */
export function ChipCheckbox({ checked, onChange, children }: { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode }) {
  return (
    <label
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-bold transition has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-coral-700 ${
        checked ? 'border-ink-900 bg-ink-900 text-cream' : 'border-blush-200 bg-cream text-ink-800 hover:border-ink-700'
      }`}
    >
      <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {checked && <Check size={14} aria-hidden />}
      {children}
    </label>
  );
}

/** A larger checkbox row with title and description (used for acknowledgements). */
export function CheckboxCard({
  checked,
  onChange,
  title,
  description,
  invalid,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  invalid?: boolean;
}) {
  return (
    <label
      className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-coral-700 ${
        checked ? 'border-mint-700 bg-mint-200/50' : invalid ? 'border-danger-700 bg-cream' : 'border-blush-200 bg-cream hover:border-ink-500'
      }`}
    >
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[var(--color-mint-700)]" />
      <span>
        <span className="block font-bold">{title}</span>
        {description && <span className="mt-0.5 block text-sm text-ink-700">{description}</span>}
      </span>
    </label>
  );
}

/** Segmented single-choice control built from radio buttons. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  hideLabel,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: ReactNode }>;
  onChange: (value: T) => void;
  hideLabel?: boolean;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className={hideLabel ? 'sr-only' : 'mb-1.5 text-sm font-bold'}>{label}</legend>
      <div className="inline-flex rounded-full bg-blush-100 p-1">
        {options.map((o) => (
          <label
            key={o.value}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-bold transition has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral-700 ${
              value === o.value ? 'bg-ink-900 text-cream' : 'text-ink-800 hover:bg-blush-200'
            }`}
          >
            <input type="radio" className="sr-only" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
