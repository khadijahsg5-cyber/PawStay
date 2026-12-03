import type { PetAvatar, Species } from '@/types/models';
import { COATS, type CoatKey, type CoatTones } from '@/components/illustrations/palette';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { useI18n } from '@/i18n';

const PATTERNS: Array<PetAvatar['pattern']> = ['solid', 'tabby', 'patched', 'pointed'];
const MOODS: Array<PetAvatar['mood']> = ['content', 'curious', 'playful', 'sleepy', 'grumpy'];

/** Lets owners design an illustrated avatar that looks like their pet. */
export function AvatarPicker({ value, species, onChange }: { value: PetAvatar; species: Species; onChange: (a: PetAvatar) => void }) {
  const { t } = useI18n();
  const avatar = { ...value, species };
  return (
    <fieldset className="grid gap-4 rounded-3xl bg-blush-50 p-4 sm:grid-cols-[140px_1fr]">
      <legend className="sr-only">{t('common.avatar.legend')}</legend>
      <div className="flex flex-col items-center">
        <PetIllustration avatar={avatar} label={t('common.avatar.preview')} animated className="w-32" />
        <span className="text-xs font-bold text-ink-700">{t('common.avatar.live')}</span>
      </div>
      <div className="space-y-3">
        <div>
          <p className="mb-1 text-sm font-bold" id="coat-label">
            {t('common.avatar.coat')}
          </p>
          <div role="radiogroup" aria-labelledby="coat-label" className="flex flex-wrap gap-2">
            {(Object.entries(COATS) as Array<[CoatKey, CoatTones]>).map(([key, tones]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={value.coat === key}
                aria-label={t(`common.avatar.coats.${key}`)}
                title={t(`common.avatar.coats.${key}`)}
                onClick={() => onChange({ ...avatar, coat: key })}
                className={`size-9 rounded-full border-2 transition ${value.coat === key ? 'scale-110 border-ink-900 ring-2 ring-coral-500' : 'border-ink-900/20'}`}
                style={{ background: `linear-gradient(135deg, ${tones.base} 55%, ${tones.patch ?? tones.shade} 55%)` }}
              />
            ))}
          </div>
        </div>
        <OptionRow
          id="pattern"
          label={t('common.avatar.pattern')}
          options={PATTERNS.map((p) => ({ value: p, label: t(`common.avatar.patterns.${p}`) }))}
          value={value.pattern}
          onChange={(pattern) => onChange({ ...avatar, pattern })}
        />
        <OptionRow
          id="mood"
          label={t('common.avatar.mood')}
          options={MOODS.map((m) => ({ value: m, label: t(`common.avatar.moods.${m}`) }))}
          value={value.mood}
          onChange={(mood) => onChange({ ...avatar, mood })}
        />
      </div>
    </fieldset>
  );
}

function OptionRow<T extends string>({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="mb-1 text-sm font-bold" id={`${id}-label`}>
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={`${id}-label`} className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={`rounded-full px-3 py-1 text-sm font-bold capitalize ${value === o.value ? 'bg-ink-900 text-cream' : 'bg-cream hover:bg-blush-100'}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
