import { Link } from 'react-router';
import { Check, Minus } from 'lucide-react';
import type { BoardingFacility, Species } from '@/types/models';
import { paths } from '@/app/paths';
import type { RatingSummary } from '@/features/reviews/logic';
import { ACCOMMODATION_LABEL, FEEDING_LABEL, SOCIALIZATION_LABEL, formatAge, formatSar } from '@/utils/format';
import { priceFor } from './logic';

/** Side-by-side comparison of up to three facilities. */
export function CompareTable({ facilities, species, ratings }: { facilities: BoardingFacility[]; species: Species; ratings: Record<string, RatingSummary> }) {
  const yes = (v: boolean) =>
    v ? (
      <span className="inline-flex items-center gap-1 font-bold text-mint-700">
        <Check size={16} aria-hidden /> Yes
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-ink-700">
        <Minus size={16} aria-hidden /> No
      </span>
    );

  const rows: Array<[string, (f: BoardingFacility) => React.ReactNode]> = [
    ['Price per night', (f) => <strong>{formatSar(priceFor(f, species))}</strong>],
    ['District', (f) => f.location.district],
    ['PawStay rating', (f) => (ratings[f.id]?.count ? `${ratings[f.id]!.average.toFixed(1)} / 5 (${ratings[f.id]!.count})` : 'No reviews')],
    ['Accepts', (f) => f.acceptedSpecies.map((s) => (s === 'cat' ? 'Cats' : 'Dogs')).join(' & ')],
    ['Accommodation', (f) => f.accommodationTypes.map((a) => ACCOMMODATION_LABEL[a]).join(', ')],
    ['Feeding', (f) => f.feedingPolicies.map((p) => FEEDING_LABEL[p]).join(', ')],
    ['Socialising', (f) => SOCIALIZATION_LABEL[f.socialization]],
    ['Vaccination record needed', (f) => yes(f.policy.vaccinationDocumentRequired)],
    ['Meet-and-greet', (f) => yes(f.policy.preBoardingMeetingRequired)],
    ['Behavior assessment', (f) => yes(f.policy.behavioralAssessmentRequired)],
    ['Must be neutered', (f) => yes(f.policy.neuteringRequired)],
    ['Minimum age', (f) => formatAge(f.policy.minimumAgeMonths)],
    ['Medication', (f) => ({ 'not-accepted': 'Not accepted', 'oral-only': 'Oral only', 'oral-and-injectable': 'Oral & injectable' })[f.policy.medicationPolicy]],
    ['Stay length', (f) => `${f.policy.minimumNights}-${f.policy.maximumNights} nights`],
    ['Free cancellation', (f) => `Up to ${f.policy.freeCancellationDays} day${f.policy.freeCancellationDays === 1 ? '' : 's'} before`],
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-separate border-spacing-0 text-sm">
        <caption className="sr-only">Comparison of selected boarding facilities</caption>
        <thead>
          <tr>
            <th scope="col" className="w-40 p-2 text-left">
              <span className="sr-only">Feature</span>
            </th>
            {facilities.map((f) => (
              <th key={f.id} scope="col" className="p-2 text-left align-bottom">
                <Link to={paths.stay(f.id)} className="font-display text-lg font-semibold hover:text-coral-700">
                  {f.name}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, render], i) => (
            <tr key={label} className={i % 2 === 0 ? 'bg-blush-50' : ''}>
              <th scope="row" className="rounded-l-xl p-2 text-left font-bold">
                {label}
              </th>
              {facilities.map((f) => (
                <td key={f.id} className="p-2 align-top last:rounded-r-xl">
                  {render(f)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
