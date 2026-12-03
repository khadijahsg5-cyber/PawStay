import { Link } from 'react-router';
import { Check, Minus } from 'lucide-react';
import type { BoardingFacility, Species } from '@/types/models';
import { paths } from '@/app/paths';
import type { RatingSummary } from '@/features/reviews/logic';
import { useI18n, type TKey } from '@/i18n';
import { formatAge, formatList, formatSar } from '@/utils/format';
import { priceFor } from './logic';

/** Side-by-side comparison of up to three facilities. */
export function CompareTable({ facilities, species, ratings }: { facilities: BoardingFacility[]; species: Species; ratings: Record<string, RatingSummary> }) {
  const { t } = useI18n();
  const yes = (v: boolean) =>
    v ? (
      <span className="inline-flex items-center gap-1 font-bold text-mint-700">
        <Check size={16} aria-hidden /> {t('common.yes')}
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-ink-700">
        <Minus size={16} aria-hidden /> {t('common.no')}
      </span>
    );

  const rows: Array<[TKey, (f: BoardingFacility) => React.ReactNode]> = [
    ['stays.table.price', (f) => <strong>{formatSar(priceFor(f, species))}</strong>],
    ['stays.table.district', (f) => f.location.district],
    [
      'stays.table.rating',
      (f) =>
        ratings[f.id]?.count
          ? t('stays.table.ratingValue', { average: ratings[f.id]!.average.toFixed(1), count: ratings[f.id]!.count })
          : t('stays.table.noReviews'),
    ],
    ['stays.table.accepts', (f) => formatList(f.acceptedSpecies.map((s) => t(`common.speciesPlural.${s}`)))],
    ['stays.table.accommodation', (f) => f.accommodationTypes.map((a) => t(`common.accommodation.${a}`)).join(t('common.comma'))],
    ['stays.table.feeding', (f) => f.feedingPolicies.map((p) => t(`common.feeding.${p}`)).join(t('common.comma'))],
    ['stays.table.socialising', (f) => t(`common.socialization.${f.socialization}`)],
    ['stays.table.vaccinationRecord', (f) => yes(f.policy.vaccinationDocumentRequired)],
    ['stays.table.meet', (f) => yes(f.policy.preBoardingMeetingRequired)],
    ['stays.table.assessment', (f) => yes(f.policy.behavioralAssessmentRequired)],
    ['stays.table.neutered', (f) => yes(f.policy.neuteringRequired)],
    ['stays.table.minAge', (f) => formatAge(f.policy.minimumAgeMonths)],
    ['stays.table.medication', (f) => t(`common.medication.${f.policy.medicationPolicy}`)],
    ['stays.table.stayLength', (f) => t('stays.table.stayLengthValue', { min: f.policy.minimumNights, max: f.policy.maximumNights })],
    ['stays.table.freeCancellation', (f) => t('stays.table.freeCancellationValue', { count: f.policy.freeCancellationDays })],
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-separate border-spacing-0 text-sm">
        <caption className="sr-only">{t('stays.table.caption')}</caption>
        <thead>
          <tr>
            <th scope="col" className="w-40 p-2 text-start">
              <span className="sr-only">{t('stays.table.feature')}</span>
            </th>
            {facilities.map((f) => (
              <th key={f.id} scope="col" className="p-2 text-start align-bottom">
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
              <th scope="row" className="rounded-s-xl p-2 text-start font-bold">
                {t(label)}
              </th>
              {facilities.map((f) => (
                <td key={f.id} className="p-2 align-top last:rounded-e-xl">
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
