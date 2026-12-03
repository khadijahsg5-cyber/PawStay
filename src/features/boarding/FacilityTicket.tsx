import { Link } from 'react-router';
import { MapPin, Scale } from 'lucide-react';
import type { BoardingFacility, Species } from '@/types/models';
import { paths } from '@/app/paths';
import { FacilityScene } from '@/components/illustrations/scenes';
import { RatingPaws } from '@/components/ui/Rating';
import { SaveToggle } from '@/components/ui/misc';
import { useSave } from '@/features/account/useSave';
import type { RatingSummary } from '@/features/reviews/logic';
import { formatSar } from '@/utils/format';
import { useI18n } from '@/i18n';
import { nightsBetween } from '@/utils/dates';
import { freeSpacesForStay, hasValidRange, priceFor } from './logic';

/** One result row in the "Find a Stay" list, styled like a ticket stub. */
export function FacilityTicket({
  facility,
  species,
  checkIn,
  checkOut,
  rating,
  comparing,
  onCompareToggle,
  compareDisabled,
}: {
  facility: BoardingFacility;
  species: Species;
  checkIn: string;
  checkOut: string;
  rating: RatingSummary;
  comparing: boolean;
  onCompareToggle: () => void;
  compareDisabled: boolean;
}) {
  const { t } = useI18n();
  const { saved, toggle } = useSave('facility', facility.id, facility.name);
  const datesSet = hasValidRange(checkIn, checkOut);
  const free = datesSet ? freeSpacesForStay(facility, checkIn, checkOut) : null;
  const nights = datesSet ? nightsBetween(checkIn, checkOut) : 0;
  const price = priceFor(facility, species);
  const p = facility.policy;
  const query = datesSet ? `?checkIn=${checkIn}&checkOut=${checkOut}` : '';

  return (
    <article
      aria-labelledby={`fac-${facility.id}`}
      className="group relative grid overflow-hidden rounded-[var(--radius-ticket)] border-2 border-ink-900 bg-cream transition hover:shadow-[var(--shadow-sticker)] md:grid-cols-[230px_1fr_190px]"
    >
      <div className="relative">
        <FacilityScene sceneKey={facility.sceneKey} className="h-full min-h-40 w-full" />
        <div className="absolute top-3 end-3 z-10 md:hidden">
          <SaveToggle saved={saved} onToggle={toggle} label={facility.name} />
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink-700">
          <MapPin size={14} aria-hidden /> {facility.location.district}
          {facility.acceptedSpecies.includes('dog') && <span className="chip bg-mint-200">{t('stays.ticket.dogFriendly')}</span>}
          {facility.acceptedSpecies.length === 1 && <span className="chip">{t('stays.ticket.catsOnly')}</span>}
        </div>
        <h2 id={`fac-${facility.id}`} className="mt-1 text-2xl">
          <Link to={`${paths.stay(facility.id)}${query}`} className="after:absolute after:inset-0 after:content-[''] hover:text-coral-700 focus-visible:outline-none">
            {facility.name}
          </Link>
        </h2>
        <p dir="auto" className="mt-1 text-ink-700">{facility.tagline}</p>
        <RatingPaws value={rating.average} count={rating.count} className="mt-2" />
        <ul className="mt-3 flex flex-wrap gap-1.5 text-xs" aria-label={t('stays.ticket.highlights')}>
          {facility.accommodationTypes.map((a) => (
            <li key={a} className="chip !text-xs">
              {t(`common.accommodation.${a}`)}
            </li>
          ))}
          {facility.feedingPolicies.map((f) => (
            <li key={f} className="chip bg-butter-200 !text-xs">
              {t(`common.feeding.${f}`)}
            </li>
          ))}
          {p.preBoardingMeetingRequired && <li className="chip bg-lilac-200 !text-xs">{t('stays.ticket.meet')}</li>}
          {p.behavioralAssessmentRequired && <li className="chip bg-lilac-200 !text-xs">{t('stays.ticket.assessment')}</li>}
          {p.vaccinationDocumentRequired && <li className="chip bg-lilac-200 !text-xs">{t('stays.ticket.vaccinationRecord')}</li>}
        </ul>
      </div>

      <div className="relative z-10 flex flex-col justify-between gap-3 border-t-2 border-dashed border-ink-900/25 p-5 md:border-t-0 md:border-s-2">
        <div className="hidden justify-end md:flex">
          <SaveToggle saved={saved} onToggle={toggle} label={facility.name} />
        </div>
        <div className="md:text-end">
          <p className="font-display text-3xl font-semibold">{formatSar(price)}</p>
          <p className="text-sm text-ink-700">{species === 'dog' ? t('stays.ticket.perNightDogs') : t('stays.ticket.perNight')}</p>
          {datesSet && <p className="mt-1 text-sm font-bold">{t('stays.ticket.totalFor', { total: formatSar(price * nights), count: nights })}</p>}
          {free !== null && (
            <p className={`mt-1 text-sm font-bold ${free > 0 ? 'text-mint-700' : 'text-danger-700'}`}>
              {free > 0 ? t('stays.ticket.spacesLeft', { count: free }) : t('stays.ticket.fullyBooked')}
            </p>
          )}
        </div>
        <label className={`flex items-center gap-2 text-sm font-bold md:justify-end ${compareDisabled && !comparing ? 'opacity-50' : 'cursor-pointer'}`}>
          <input type="checkbox" checked={comparing} disabled={compareDisabled && !comparing} onChange={onCompareToggle} className="size-4 accent-[var(--color-ink-900)]" />
          <Scale size={14} aria-hidden /> {t('stays.ticket.compare')}
        </label>
      </div>
    </article>
  );
}
