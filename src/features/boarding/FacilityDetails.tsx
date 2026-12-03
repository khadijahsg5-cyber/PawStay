import type { ReactNode } from 'react';
import { CalendarCheck, Clock, Pill, ShieldCheck, Syringe, Users, Utensils } from 'lucide-react';
import type { BoardingFacility } from '@/types/models';
import { WEEKDAYS, formatAge, formatSar } from '@/utils/format';
import { useI18n } from '@/i18n';

/** Read-only sections of a facility profile (policies, services, hours). */

export function InfoBlock({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-blush-100 text-ink-900">{icon}</div>
      <div>
        <h3 className="text-lg">{title}</h3>
        <div className="mt-1 text-ink-700">{children}</div>
      </div>
    </div>
  );
}

export function AccommodationAndFeeding({ facility }: { facility: BoardingFacility }) {
  const { t } = useI18n();
  return (
    <section aria-labelledby="stay-style" className="space-y-6">
      <h2 id="stay-style" className="text-3xl">
        {t('facility.howPetsStay')}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {facility.accommodationTypes.map((a) => (
          <div key={a} className="rounded-3xl border-2 border-blush-200 p-4">
            <p className="font-display text-lg font-semibold">{t(`common.accommodation.${a}`)}</p>
            <p className="text-sm text-ink-700">{t(`common.accommodationHint.${a}`)}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <InfoBlock icon={<Utensils size={20} aria-hidden />} title={t('facility.feeding')}>
          <ul className="list-disc ps-5">
            {facility.feedingPolicies.map((p) => (
              <li key={p}>{t(`common.feeding.${p}`)}</li>
            ))}
          </ul>
        </InfoBlock>
        <InfoBlock icon={<Users size={20} aria-hidden />} title={t('facility.socialising')}>
          {t(`common.socialization.${facility.socialization}`)}
        </InfoBlock>
      </div>
    </section>
  );
}

export function Requirements({ facility }: { facility: BoardingFacility }) {
  const { t } = useI18n();
  const p = facility.policy;
  return (
    <section aria-labelledby="reqs" className="rounded-[var(--radius-blob)] bg-lilac-200/60 p-6">
      <h2 id="reqs" className="text-3xl">
        {t('facility.rulesTitle')}
      </h2>
      <p className="mt-1 text-sm text-ink-800">{t('facility.rulesSetBy', { name: facility.name })}</p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <InfoBlock icon={<Syringe size={20} aria-hidden />} title={t('facility.vaccinations')}>
          {p.vaccinationRequired ? (
            <>
              {t('facility.vaccinesRequired', { vaccines: p.requiredVaccines.join(t('common.comma')) })}
              {p.vaccinationDocumentRequired ? <strong className="block text-ink-900">{t('facility.recordMustAttach')}</strong> : t('facility.bringRecord')}
            </>
          ) : (
            t('facility.vaccinesRecommended')
          )}
        </InfoBlock>
        <InfoBlock icon={<ShieldCheck size={20} aria-hidden />} title={t('facility.health')}>
          <ul className="list-disc ps-5">
            {p.healthRequirements.map((h) => (
              <li key={h} dir="auto">{h}</li>
            ))}
            <li>{t('facility.minAge', { age: formatAge(p.minimumAgeMonths) })}</li>
            {p.neuteringRequired && <li>{t('facility.mustBeNeutered')}</li>}
          </ul>
        </InfoBlock>
        <InfoBlock icon={<Users size={20} aria-hidden />} title={t('facility.behavior')}>
          <ul className="list-disc ps-5">
            <li>{p.behavioralAssessmentRequired ? t('facility.assessmentRequired') : t('facility.noAssessment')}</li>
            <li>{p.preBoardingMeetingRequired ? t('facility.meetRequired') : t('facility.noMeet')}</li>
          </ul>
        </InfoBlock>
        <InfoBlock icon={<Pill size={20} aria-hidden />} title={t('facility.medication')}>
          <span dir="auto">{p.medicationNotes}</span>
        </InfoBlock>
        <InfoBlock icon={<Clock size={20} aria-hidden />} title={t('facility.checkInOut')}>
          {t('facility.checkInOutTimes', { inFrom: p.checkIn.from, inUntil: p.checkIn.until, outFrom: p.checkOut.from, outUntil: p.checkOut.until })}
          <span className="block">{t('facility.stayLength', { min: p.minimumNights, max: p.maximumNights })}</span>
        </InfoBlock>
        <InfoBlock icon={<CalendarCheck size={20} aria-hidden />} title={t('facility.cancellation')}>
          <span dir="auto">{p.cancellationNotes}</span>
        </InfoBlock>
      </div>
    </section>
  );
}

export function ServicesAndHours({ facility }: { facility: BoardingFacility }) {
  const { t } = useI18n();
  return (
    <section aria-labelledby="services" className="grid gap-8 md:grid-cols-2">
      <div>
        <h2 id="services" className="text-3xl">
          {t('facility.services')}
        </h2>
        <ul className="mt-4 divide-y-2 divide-dashed divide-blush-200">
          {facility.services.map((s) => (
            <li key={s.name} className="flex justify-between gap-4 py-2.5">
              <span>{s.name}</span>
              <span className="font-bold">{s.priceSar ? t('facility.extraPrice', { price: formatSar(s.priceSar) }) : t('facility.included')}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="text-3xl">{t('facility.openingHours')}</h2>
        <OpeningHoursTable hours={facility.openingHours} />
      </div>
    </section>
  );
}

export function OpeningHoursTable({ hours, highlightToday = true }: { hours: BoardingFacility['openingHours']; highlightToday?: boolean }) {
  const { t } = useI18n();
  const today = WEEKDAYS[new Date().getDay()];
  return (
    <table className="mt-4 w-full text-sm">
      <caption className="sr-only">{t('common.openingHours.caption')}</caption>
      <tbody>
        {WEEKDAYS.map((d) => {
          const slot = hours[d];
          const isToday = highlightToday && d === today;
          return (
            <tr key={d} className={isToday ? 'bg-butter-200 font-bold' : ''}>
              <th scope="row" className="rounded-s-lg px-2 py-1.5 text-start font-semibold">
                {t(`common.weekday.${d}`)}
                {isToday && <span className="ms-1 text-xs">{t('common.openingHours.today')}</span>}
              </th>
              <td className="rounded-e-lg px-2 py-1.5 text-end">
                {slot ? (slot.open === '00:00' && slot.close === '24:00' ? t('common.openingHours.open24') : t('common.openingHours.slot', { open: slot.open, close: slot.close })) : t('common.openingHours.closed')}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
