import { Logo } from '@/components/brand/Logo';
import { LogoMark } from '@/components/brand/LogoMark';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import type { CoatKey } from '@/components/illustrations/palette';
import type { PetAvatar } from '@/types/models';
import { useI18n } from '@/i18n';

const swatches: Array<{ name: string; varName: string; onDark?: boolean }> = [
  { name: 'cream', varName: '--color-cream' },
  { name: 'blush 100', varName: '--color-blush-100' },
  { name: 'blush 300', varName: '--color-blush-300' },
  { name: 'coral 500', varName: '--color-coral-500' },
  { name: 'coral 700', varName: '--color-coral-700', onDark: true },
  { name: 'ink 900', varName: '--color-ink-900', onDark: true },
  { name: 'ink 700', varName: '--color-ink-700', onDark: true },
  { name: 'mint 400', varName: '--color-mint-400' },
  { name: 'mint 700', varName: '--color-mint-700', onDark: true },
  { name: 'ginger 500', varName: '--color-ginger-500' },
  { name: 'butter 200', varName: '--color-butter-200' },
  { name: 'lilac 200', varName: '--color-lilac-200' },
];

const cast: PetAvatar[] = [
  { species: 'cat', coat: 'ginger', pattern: 'tabby', mood: 'content' },
  { species: 'cat', coat: 'cream', pattern: 'solid', mood: 'grumpy' },
  { species: 'cat', coat: 'tuxedo', pattern: 'solid', mood: 'curious' },
  { species: 'cat', coat: 'calico', pattern: 'patched', mood: 'playful' },
  { species: 'cat', coat: 'snow', pattern: 'pointed', mood: 'sleepy' },
  { species: 'cat', coat: 'smoke', pattern: 'tabby', mood: 'curious' },
  { species: 'dog', coat: 'cocoa', pattern: 'patched', mood: 'playful' },
  { species: 'dog', coat: 'cream', pattern: 'solid', mood: 'content' },
];

/** Living style guide: palette, type, controls, logo and illustration cast. */
export function StyleGuidePage() {
  const { t } = useI18n();
  const castLabel = (a: PetAvatar) => {
    const coat = t(`common.avatar.coats.${a.coat as CoatKey}`);
    const mood = t(`common.avatar.moods.${a.mood}`);
    return a.species === 'dog'
      ? t('common.styleGuide.castDog', { coat, mood })
      : t('common.styleGuide.castItem', { coat, pattern: t(`common.avatar.patterns.${a.pattern}`), mood });
  };
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-6 py-12">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Logo size={48} />
          <h1 className="heading-playful mt-6 text-5xl md:text-6xl">
            {t('common.styleGuide.title')}
            <span className="dot">{t('common.dot')}</span>
          </h1>
          <p className="mt-3 max-w-xl text-ink-700">{t('common.styleGuide.intro')}</p>
        </div>
        <div className="flex items-center gap-4 rounded-[var(--radius-blob)] bg-ink-900 p-5">
          <LogoMark width={64} height={64} bodyColor="var(--color-cream)" cutoutColor="var(--color-ink-900)" title={t('common.styleGuide.markDark')} />
          <LogoMark width={64} height={64} bodyColor="var(--color-coral-500)" cutoutColor="var(--color-ink-900)" title={t('common.styleGuide.markCoral')} />
        </div>
      </header>

      <section aria-labelledby="sg-colors">
        <h2 id="sg-colors" className="text-2xl">{t('common.styleGuide.color')}</h2>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {swatches.map((s) => (
            <li
              key={s.name}
              className="flex h-24 flex-col justify-end rounded-2xl border-2 border-ink-900/10 p-3 text-sm font-bold"
              style={{ background: `var(${s.varName})`, color: s.onDark ? 'var(--color-cream)' : 'var(--color-ink-900)' }}
            >
              {s.name}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sg-type" className="grid gap-8 md:grid-cols-2">
        <div>
          <h2 id="sg-type" className="text-2xl">{t('common.styleGuide.type')}</h2>
          <p className="heading-playful mt-4 text-6xl">
            {t('common.styleGuide.sample')}
            <span className="dot">{t('common.dot')}</span>
          </p>
          <p className="mt-2 font-display text-3xl">{t('common.styleGuide.display')}</p>
          <p className="mt-2 text-lg">{t('common.styleGuide.body')}</p>
          <p className="mt-2 text-lg" lang="ar" dir="rtl" style={{ fontFamily: 'var(--font-arabic)' }}>
            {t('common.styleGuide.arabicDisplay')}
          </p>
        </div>
        <div className="space-y-4">
          <h2 className="text-2xl">{t('common.styleGuide.controls')}</h2>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-primary">{t('common.styleGuide.btnFind')}</button>
            <button className="btn btn-ink">{t('common.styleGuide.btnContinue')}</button>
            <button className="btn btn-ghost">{t('common.styleGuide.btnSave')}</button>
            <button className="btn btn-primary" disabled>
              {t('common.styleGuide.btnDisabled')}
            </button>
          </div>
          <label className="block">
            <span className="mb-1 block text-sm font-bold">{t('common.styleGuide.petName')}</span>
            <input className="field" placeholder={t('common.styleGuide.petNamePlaceholder')} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-bold">{t('common.styleGuide.withError')}</span>
            <input className="field" aria-invalid="true" defaultValue="" />
            <span className="mt-1 block text-sm text-danger-700">{t('common.styleGuide.errorSample')}</span>
          </label>
          <div className="flex flex-wrap gap-2">
            <span className="chip">{t('common.styleGuide.chipCats')}</span>
            <span className="chip bg-mint-200">{t('common.styleGuide.chipDogs')}</span>
            <span className="chip bg-butter-200">{t('common.styleGuide.chipMeet')}</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="sg-cast">
        <h2 id="sg-cast" className="text-2xl">{t('common.styleGuide.cast')}</h2>
        <p className="mt-2 max-w-2xl text-ink-700">{t('common.styleGuide.castIntro')}</p>
        <ul className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
          {cast.map((avatar) => (
            <li key={`${avatar.species}-${avatar.coat}-${avatar.mood}`} className="flex flex-col items-center gap-2 rounded-3xl bg-blush-100 p-4">
              <PetIllustration avatar={avatar} label={castLabel(avatar)} animated className="w-32" />
              <span className="text-center text-sm font-bold text-ink-700">{castLabel(avatar)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
