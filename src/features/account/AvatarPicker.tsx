import type { PetAvatar, Species } from '@/types/models';
import { COATS, type CoatTones } from '@/components/illustrations/palette';
import { PetIllustration } from '@/components/illustrations/PetIllustration';

const PATTERNS: Array<PetAvatar['pattern']> = ['solid', 'tabby', 'patched', 'pointed'];
const MOODS: Array<PetAvatar['mood']> = ['content', 'curious', 'playful', 'sleepy', 'grumpy'];

/** Lets owners design an illustrated avatar that looks like their pet. */
export function AvatarPicker({ value, species, onChange }: { value: PetAvatar; species: Species; onChange: (a: PetAvatar) => void }) {
  const avatar = { ...value, species };
  return (
    <fieldset className="grid gap-4 rounded-3xl bg-blush-50 p-4 sm:grid-cols-[140px_1fr]">
      <legend className="sr-only">Illustrated avatar</legend>
      <div className="flex flex-col items-center">
        <PetIllustration avatar={avatar} label="Avatar preview" animated className="w-32" />
        <span className="text-xs font-bold text-ink-700">Live preview</span>
      </div>
      <div className="space-y-3">
        <div>
          <p className="mb-1 text-sm font-bold" id="coat-label">
            Coat
          </p>
          <div role="radiogroup" aria-labelledby="coat-label" className="flex flex-wrap gap-2">
            {(Object.entries(COATS) as Array<[string, CoatTones]>).map(([key, tones]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={value.coat === key}
                aria-label={key}
                title={key}
                onClick={() => onChange({ ...avatar, coat: key })}
                className={`size-9 rounded-full border-2 transition ${value.coat === key ? 'scale-110 border-ink-900 ring-2 ring-coral-500' : 'border-ink-900/20'}`}
                style={{ background: `linear-gradient(135deg, ${tones.base} 55%, ${tones.patch ?? tones.shade} 55%)` }}
              />
            ))}
          </div>
        </div>
        <OptionRow label="Pattern" options={PATTERNS} value={value.pattern} onChange={(pattern) => onChange({ ...avatar, pattern })} />
        <OptionRow label="Mood" options={MOODS} value={value.mood} onChange={(mood) => onChange({ ...avatar, mood })} />
      </div>
    </fieldset>
  );
}

function OptionRow<T extends string>({ label, options, value, onChange }: { label: string; options: T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div>
      <p className="mb-1 text-sm font-bold" id={`${label}-label`}>
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={`${label}-label`} className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            onClick={() => onChange(o)}
            className={`rounded-full px-3 py-1 text-sm font-bold capitalize ${value === o ? 'bg-ink-900 text-cream' : 'bg-cream hover:bg-blush-100'}`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
