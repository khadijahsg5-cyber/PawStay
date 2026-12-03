import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { useI18n } from '@/i18n';

/** Shown if a page crashes. Kept free of app context so it always renders. */
export function ErrorPage() {
  // useI18n reads a module-level store, so this works even without app providers.
  const { t } = useI18n();
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-5 px-6 text-center">
      <PetIllustration avatar={{ species: 'cat', coat: 'tuxedo', pattern: 'solid', mood: 'grumpy' }} label={t('common.errorPage.art')} className="w-40" />
      <h1 className="heading-playful text-4xl">
        {t('common.errorPage.title')}
        <span className="dot">{t('common.dot')}</span>
      </h1>
      <p className="text-ink-700">{t('common.errorPage.body')}</p>
      <a href="/" className="btn btn-primary">
        {t('common.backHome')}
      </a>
    </main>
  );
}
