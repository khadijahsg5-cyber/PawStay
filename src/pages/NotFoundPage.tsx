import { Link } from 'react-router';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { paths } from '@/app/paths';
import { useI18n } from '@/i18n';

export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-5 px-6 py-16 text-center">
      <PetIllustration
        avatar={{ species: 'cat', coat: 'midnight', pattern: 'solid', mood: 'curious' }}
        label={t('common.notFound.art')}
        animated
        className="w-40"
      />
      <h1 className="heading-playful text-4xl">
        {t('common.notFound.title')}
        <span className="dot">{t('common.dot')}</span>
      </h1>
      <p className="text-ink-700">{t('common.notFound.body')}</p>
      <Link to={paths.home} className="btn btn-primary">
        {t('common.backHome')}
      </Link>
    </div>
  );
}
