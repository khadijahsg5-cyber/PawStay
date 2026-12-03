import { Link, useParams } from 'react-router';
import { ArrowLeft, Check, Mail, MapPin, Phone, Siren, Star } from 'lucide-react';
import { CLINICS } from '@/data/clinics';
import { paths } from '@/app/paths';
import { ClinicScene, DemoMap } from '@/components/illustrations/scenes';
import { DemoBadge, SaveToggle } from '@/components/ui/misc';
import { RatingPaws } from '@/components/ui/Rating';
import { useApp } from '@/context/AppStore';
import { useSave } from '@/features/account/useSave';
import { OpeningHoursTable } from '@/features/boarding/FacilityDetails';
import { ReviewSection } from '@/features/reviews/ReviewSection';
import { ratingSummary } from '@/features/reviews/logic';
import { isClinicOpen } from '@/features/veterinary/logic';
import { formatList } from '@/utils/format';
import { useI18n } from '@/i18n';
import { NotFoundPage } from './NotFoundPage';

export function VetPage() {
  const { clinicId } = useParams();
  const clinic = CLINICS.find((c) => c.id === clinicId);
  const { t } = useI18n();
  const { reviews } = useApp();
  const { saved, toggle } = useSave('clinic', clinicId ?? '', clinic?.name ?? t('account.clinicFallback'));
  if (!clinic) return <NotFoundPage />;

  const open = isClinicOpen(clinic, new Date());
  const summary = ratingSummary(reviews, 'clinic', clinic.id);
  const species = formatList(clinic.acceptedSpecies.map((s) => t(`common.speciesPlural.${s}`)));

  return (
    <article className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to={paths.vets} className="inline-flex items-center gap-1 font-bold text-ink-700 hover:text-coral-700">
        <ArrowLeft size={16} aria-hidden className="rtl:-scale-x-100" /> {t('vets.allClinics')}
      </Link>

      <header className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="overflow-hidden rounded-[2.5rem_2.5rem_0.75rem_2.5rem] border-2 border-ink-900 rtl:rounded-[2.5rem_2.5rem_2.5rem_0.75rem]">
          <ClinicScene emergency={clinic.emergency.is24Hours} className="block aspect-[16/10] w-full" label={t('vets.art', { name: clinic.name })} />
        </div>
        <div className="flex flex-col justify-end">
          <div className="flex flex-wrap items-center gap-2">
            <DemoBadge />
            <span className={`chip ${open ? 'bg-mint-200 text-mint-700' : ''}`}>{clinic.emergency.is24Hours ? t('vets.open247') : open ? t('vets.openNow') : t('vets.closedNow')}</span>
          </div>
          <h1 className="mt-3 text-4xl md:text-5xl">{clinic.name}</h1>
          <p className="mt-2 flex items-center gap-1 font-bold text-ink-700">
            <MapPin size={16} aria-hidden /> <bdi>{clinic.location.address}</bdi>
          </p>
          <p dir="auto" className="mt-4 text-lg text-ink-800">{clinic.description}</p>
          <p className="mt-2 text-ink-700">{t('vets.treats', { species })}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a className="btn btn-ink" href={`tel:${clinic.contact.phone.replace(/\s/g, '')}`}>
              <Phone size={16} aria-hidden /> {t('vets.call')} <bdi dir="ltr">{clinic.contact.phone}</bdi>
            </a>
            {clinic.contact.email && (
              <a className="btn btn-ghost" href={`mailto:${clinic.contact.email}`}>
                <Mail size={16} aria-hidden /> {t('vets.email')}
              </a>
            )}
            <SaveToggle saved={saved} onToggle={toggle} label={clinic.name} variant="button" />
          </div>
          <p className="mt-2 text-xs text-ink-700">{t('vets.fictionalContact')}</p>
        </div>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-14">
          <section aria-labelledby="emergency" className={`rounded-[var(--radius-blob)] p-6 ${clinic.emergency.available ? 'bg-coral-300/40' : 'bg-blush-50'}`}>
            <h2 id="emergency" className="flex items-center gap-2 text-2xl">
              <Siren aria-hidden /> {t('vets.emergencyCare')}
            </h2>
            <p className="mt-2 font-bold">{clinic.emergency.available ? (clinic.emergency.is24Hours ? t('vets.emergencyAvailable24') : t('vets.emergencyAvailable')) : t('vets.emergencyNotAvailable')}</p>
            <p dir="auto" className="mt-1 text-ink-800">{clinic.emergency.notes}</p>
          </section>

          <section aria-labelledby="vet-services">
            <h2 id="vet-services" className="text-3xl">
              {t('vets.services')}
            </h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {clinic.services.map((s) => (
                <li key={s} className="flex items-center gap-2 rounded-2xl bg-mint-200/60 px-4 py-2.5 font-semibold">
                  <Check size={16} className="text-mint-700" aria-hidden /> {t(`common.vetService.${s}`)}
                </li>
              ))}
            </ul>
          </section>

          <ReviewSection targetType="clinic" targetId={clinic.id} placeName={clinic.name} />

          <section aria-labelledby="google-demo" className="rounded-3xl border-2 border-dashed border-ink-500 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="google-demo" className="text-2xl">
                {t('vets.googleTitle')}
              </h2>
              <DemoBadge>{t('vets.googleBadge')}</DemoBadge>
            </div>
            <p className="mt-2 flex items-center gap-2 text-lg">
              <Star size={18} className="fill-ginger-500 text-ginger-500" aria-hidden />
              <strong>{clinic.demoGoogle.rating.toFixed(1)}</strong>
              <span className="text-ink-700">{t('vets.googleFrom', { count: clinic.demoGoogle.reviewCount })}</span>
            </p>
            <ul className="mt-4 space-y-3">
              {clinic.demoGoogle.reviews.map((r) => (
                <li key={r.author + r.text} className="rounded-2xl bg-blush-50 p-4">
                  <p className="text-sm font-bold">
                    {t('vets.googleReview', { author: r.author, rating: r.rating, date: r.relativeDate })}
                  </p>
                  <p dir="auto" className="mt-1 text-ink-800">{r.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-ink-700">{t('vets.googleNote')}</p>
          </section>
        </div>

        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[2rem] border-2 border-ink-900 bg-cream p-6">
            <h2 className="text-2xl">{t('vets.openingHours')}</h2>
            <OpeningHoursTable hours={clinic.openingHours} />
            <div className="mt-4 border-t-2 border-dashed border-ink-900/20 pt-4">
              <RatingPaws value={summary.average} count={summary.count} />
            </div>
          </div>
          <DemoMap className="aspect-[5/4]" pins={[{ id: clinic.id, label: clinic.name, x: clinic.location.mapPosition.x, y: clinic.location.mapPosition.y, tone: 'coral' }]} activeId={clinic.id} />
        </aside>
      </div>
    </article>
  );
}
