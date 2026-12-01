import type { ReactNode } from 'react';
import { CalendarCheck, Clock, Pill, ShieldCheck, Syringe, Users, Utensils } from 'lucide-react';
import type { BoardingFacility } from '@/types/models';
import { ACCOMMODATION_HINT, ACCOMMODATION_LABEL, FEEDING_LABEL, SOCIALIZATION_LABEL, WEEKDAYS, WEEKDAY_LABEL, formatAge, formatSar } from '@/utils/format';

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
  return (
    <section aria-labelledby="stay-style" className="space-y-6">
      <h2 id="stay-style" className="text-3xl">
        How pets stay
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {facility.accommodationTypes.map((a) => (
          <div key={a} className="rounded-3xl border-2 border-blush-200 p-4">
            <p className="font-display text-lg font-semibold">{ACCOMMODATION_LABEL[a]}</p>
            <p className="text-sm text-ink-700">{ACCOMMODATION_HINT[a]}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <InfoBlock icon={<Utensils size={20} aria-hidden />} title="Feeding">
          <ul className="list-disc pl-5">
            {facility.feedingPolicies.map((p) => (
              <li key={p}>{FEEDING_LABEL[p]}</li>
            ))}
          </ul>
        </InfoBlock>
        <InfoBlock icon={<Users size={20} aria-hidden />} title="Socialising">
          {SOCIALIZATION_LABEL[facility.socialization]}
        </InfoBlock>
      </div>
    </section>
  );
}

export function Requirements({ facility }: { facility: BoardingFacility }) {
  const p = facility.policy;
  return (
    <section aria-labelledby="reqs" className="rounded-[var(--radius-blob)] bg-lilac-200/60 p-6">
      <h2 id="reqs" className="text-3xl">
        House rules &amp; requirements
      </h2>
      <p className="mt-1 text-sm text-ink-800">Set by {facility.name}. Other facilities may have different rules.</p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <InfoBlock icon={<Syringe size={20} aria-hidden />} title="Vaccinations">
          {p.vaccinationRequired ? (
            <>
              Required: {p.requiredVaccines.join(', ')}.
              {p.vaccinationDocumentRequired ? <strong className="block text-ink-900">A copy of the record must be attached to your request.</strong> : ' Bring the record to check-in.'}
            </>
          ) : (
            'Not required, but recommended.'
          )}
        </InfoBlock>
        <InfoBlock icon={<ShieldCheck size={20} aria-hidden />} title="Health & eligibility">
          <ul className="list-disc pl-5">
            {p.healthRequirements.map((h) => (
              <li key={h}>{h}</li>
            ))}
            <li>Minimum age: {formatAge(p.minimumAgeMonths)}</li>
            {p.neuteringRequired && <li>Must be neutered or spayed</li>}
          </ul>
        </InfoBlock>
        <InfoBlock icon={<Users size={20} aria-hidden />} title="Behavior & meetings">
          <ul className="list-disc pl-5">
            <li>{p.behavioralAssessmentRequired ? 'Behavioral assessment required before the first stay.' : 'No behavioral assessment.'}</li>
            <li>{p.preBoardingMeetingRequired ? 'Meet-and-greet visit required before the stay.' : 'No pre-boarding meeting needed.'}</li>
          </ul>
        </InfoBlock>
        <InfoBlock icon={<Pill size={20} aria-hidden />} title="Medication">
          {p.medicationNotes}
        </InfoBlock>
        <InfoBlock icon={<Clock size={20} aria-hidden />} title="Check-in & check-out">
          Check-in {p.checkIn.from}-{p.checkIn.until} · Check-out {p.checkOut.from}-{p.checkOut.until}
          <span className="block">
            Stays of {p.minimumNights}-{p.maximumNights} nights.
          </span>
        </InfoBlock>
        <InfoBlock icon={<CalendarCheck size={20} aria-hidden />} title="Cancellation">
          {p.cancellationNotes}
        </InfoBlock>
      </div>
    </section>
  );
}

export function ServicesAndHours({ facility }: { facility: BoardingFacility }) {
  return (
    <section aria-labelledby="services" className="grid gap-8 md:grid-cols-2">
      <div>
        <h2 id="services" className="text-3xl">
          Services
        </h2>
        <ul className="mt-4 divide-y-2 divide-dashed divide-blush-200">
          {facility.services.map((s) => (
            <li key={s.name} className="flex justify-between gap-4 py-2.5">
              <span>{s.name}</span>
              <span className="font-bold">{s.priceSar ? `+${formatSar(s.priceSar)}` : 'Included'}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="text-3xl">Opening hours</h2>
        <OpeningHoursTable hours={facility.openingHours} />
      </div>
    </section>
  );
}

export function OpeningHoursTable({ hours, highlightToday = true }: { hours: BoardingFacility['openingHours']; highlightToday?: boolean }) {
  const today = WEEKDAYS[new Date().getDay()];
  return (
    <table className="mt-4 w-full text-sm">
      <caption className="sr-only">Opening hours</caption>
      <tbody>
        {WEEKDAYS.map((d) => {
          const slot = hours[d];
          const isToday = highlightToday && d === today;
          return (
            <tr key={d} className={isToday ? 'bg-butter-200 font-bold' : ''}>
              <th scope="row" className="rounded-l-lg px-2 py-1.5 text-left font-semibold">
                {WEEKDAY_LABEL[d]}
                {isToday && <span className="ml-1 text-xs">(today)</span>}
              </th>
              <td className="rounded-r-lg px-2 py-1.5 text-right">
                {slot ? (slot.open === '00:00' && slot.close === '24:00' ? 'Open 24 hours' : `${slot.open} - ${slot.close}`) : 'Closed'}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
