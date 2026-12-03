import { useRef, useState, type FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { ArrowLeft, FileCheck, Hourglass, Plus, Upload } from 'lucide-react';
import type { AccommodationType, BoardingFacility, FeedingPolicy, Reservation, SimulatedDocument } from '@/types/models';
import { FACILITIES } from '@/data/facilities';
import { paths } from '@/app/paths';
import { useApp } from '@/context/AppStore';
import { useToast } from '@/context/ToastContext';
import { Dialog } from '@/components/ui/Dialog';
import { CheckboxCard, TextArea } from '@/components/ui/fields';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { useAuthUI } from '@/features/account/AuthDialog';
import { PetForm } from '@/features/account/PetForm';
import {
  buildReservation,
  checkPetEligibility,
  estimateTotal,
  freeSpacesForStay,
  priceFor,
  requirementsFor,
  validateReservation,
  validateStayDates,
  type ReservationDraft,
  type Requirement,
  type ReservationErrors,
} from '@/features/boarding/logic';
import { Trans, useI18n, type Message } from '@/i18n';
import { createId, nowISO } from '@/services/id';
import { addDays, formatDate, isValidISODate, nightsBetween, todayISO } from '@/utils/dates';
import { formatAge, formatSar } from '@/utils/format';
import { NotFoundPage } from './NotFoundPage';

export function ReservePage() {
  const { facilityId } = useParams();
  const facility = FACILITIES.find((f) => f.id === facilityId);
  const { user } = useApp();
  const { openAuth } = useAuthUI();
  const { t } = useI18n();
  const [submitted, setSubmitted] = useState<Reservation | null>(null);

  if (!facility) return <NotFoundPage />;

  if (!user) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-20 text-center">
        <PetIllustration avatar={{ species: 'cat', coat: 'tuxedo', pattern: 'solid', mood: 'curious' }} animated className="w-40" />
        <h1 className="heading-playful text-4xl">
          {t('reserve.whoAsking')}
          <span className="dot">{t('common.questionMark')}</span>
        </h1>
        <p className="text-ink-700">{t('reserve.signInBody', { name: facility.name })}</p>
        <button type="button" className="btn btn-ink" onClick={() => openAuth('signin', t('reserve.signInReason', { name: facility.name }))}>
          {t('common.signInToContinue')}
        </button>
        <Link to={paths.stay(facility.id)} className="font-bold text-coral-700 underline">
          {t('reserve.backTo', { name: facility.name })}
        </Link>
      </div>
    );
  }

  if (submitted) return <Confirmation reservation={submitted} facility={facility} />;
  return <ReservationForm facility={facility} onSubmitted={setSubmitted} />;
}

function ReservationForm({ facility, onSubmitted }: { facility: BoardingFacility; onSubmitted: (r: Reservation) => void }) {
  const { user, myPets, reservations, addReservation } = useApp();
  const toast = useToast();
  const { t, tm } = useI18n();
  const [params] = useSearchParams();
  const today = todayISO();
  const summaryRef = useRef<HTMLDivElement>(null);

  const initIn = params.get('checkIn') ?? '';
  const initOut = params.get('checkOut') ?? '';
  const eligiblePet = myPets.find((p) => checkPetEligibility(facility, p).length === 0);

  const [draft, setDraft] = useState<ReservationDraft>({
    checkIn: isValidISODate(initIn) ? initIn : '',
    checkOut: isValidISODate(initOut) ? initOut : '',
    petId: eligiblePet?.id ?? '',
    accommodationType: facility.accommodationTypes.length === 1 ? facility.accommodationTypes[0]! : '',
    feedingPolicy: facility.feedingPolicies.length === 1 ? facility.feedingPolicies[0]! : '',
    acknowledged: [],
    notes: '',
  });
  const [errors, setErrors] = useState<ReservationErrors>({});
  const [petDialog, setPetDialog] = useState(false);

  const set = <K extends keyof ReservationDraft>(k: K, v: ReservationDraft[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const pet = myPets.find((p) => p.id === draft.petId);
  const requirements = requirementsFor(facility);
  // Fixed rules are translated; the facility's own wording (seed data) is shown as written.
  const requirementDescription = (r: Requirement): string => {
    if (r.key === 'vaccinations') return t('reserve.requirement.vaccinations.description', { vaccines: (r.details ?? []).join(t('common.comma')) });
    if (r.key === 'assessment' || r.key === 'meet-and-greet') return t(`reserve.requirement.${r.key}.description`);
    return (r.details ?? []).join(t('common.listSeparator'));
  };
  const dateErrors = validateStayDates(draft.checkIn, draft.checkOut, today, facility.policy);
  const datesOk = !dateErrors.checkIn && !dateErrors.checkOut;
  const nights = datesOk ? nightsBetween(draft.checkIn, draft.checkOut) : 0;
  const total = pet && datesOk ? estimateTotal(facility, pet.species, draft.checkIn, draft.checkOut) : 0;
  const needsDocument = facility.policy.vaccinationDocumentRequired && !pet?.vaccinationDocument;

  const attach = (file: File | undefined) => {
    if (!file) return;
    const doc: SimulatedDocument = { fileName: file.name, uploadedAt: nowISO() };
    set('vaccinationDocument', doc);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateReservation({ draft, facility, pet, existing: reservations, today });
    setErrors(errs);
    if (Object.keys(errs).length) {
      // Move focus to the error summary so keyboard and screen-reader users hear what to fix.
      window.requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    const reservation = buildReservation({ id: createId('res'), now: nowISO(), userId: user!.id, facility, pet: pet!, draft });
    addReservation(reservation);
    toast(t('reserve.toastSent'));
    window.scrollTo({ top: 0 });
    onSubmitted(reservation);
  };

  const { eligibility, ...fieldErrors } = errors;
  const errorList = [...Object.values(fieldErrors), ...(eligibility ?? [])].filter((m): m is Message => !!m).map(tm);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link to={paths.stay(facility.id)} className="inline-flex items-center gap-1 font-bold text-ink-700 hover:text-coral-700">
        <ArrowLeft size={16} aria-hidden className="rtl:-scale-x-100" /> {facility.name}
      </Link>
      <h1 className="heading-playful mt-3 text-4xl md:text-5xl">
        {t('reserve.title')}
        <span className="dot">{t('common.dot')}</span>
      </h1>
      <p className="mt-2 max-w-2xl text-ink-700">
        <Trans k="reserve.intro" values={{ name: facility.name }} />
      </p>

      {errorList.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="mt-6 rounded-3xl border-2 border-danger-700 bg-blush-50 p-5 outline-none">
          <h2 className="text-xl text-danger-700">{t('reserve.errorSummary')}</h2>
          <ul className="mt-2 list-disc ps-5 text-ink-800">
            {errorList.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <form noValidate onSubmit={submit} className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-10">
          {/* 1. Dates */}
          <Step n={1} title={t('reserve.stepDates')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold">
                {t('stays.checkIn')}
                <input
                  type="date"
                  min={today}
                  value={draft.checkIn}
                  aria-invalid={!!errors.checkIn}
                  onChange={(e) => {
                    const v = e.target.value;
                    setDraft((d) => ({ ...d, checkIn: v, checkOut: v && (!d.checkOut || d.checkOut <= v) ? addDays(v, Math.max(3, facility.policy.minimumNights)) : d.checkOut }));
                  }}
                  className="field mt-1"
                />
              </label>
              <label className="text-sm font-bold">
                {t('stays.checkOut')}
                <input type="date" min={draft.checkIn || today} value={draft.checkOut} aria-invalid={!!errors.checkOut} onChange={(e) => set('checkOut', e.target.value)} className="field mt-1" />
              </label>
            </div>
            <p className="mt-2 text-sm text-ink-700">
              {datesOk ? (
                freeSpacesForStay(facility, draft.checkIn, draft.checkOut) > 0 ? (
                  <span className="font-bold text-mint-700">{t('reserve.spaceAvailable', { count: nights })}</span>
                ) : (
                  <span className="font-bold text-danger-700">{t('reserve.fullyBooked')}</span>
                )
              ) : (
                tm((dateErrors.checkIn ?? dateErrors.checkOut)!)
              )}
            </p>
            <p className="mt-1 text-xs text-ink-700">
              {t('reserve.checkInInfo', {
                from: facility.policy.checkIn.from,
                until: facility.policy.checkIn.until,
                min: facility.policy.minimumNights,
                max: facility.policy.maximumNights,
              })}
            </p>
          </Step>

          {/* 2. Pet */}
          <Step n={2} title={t('reserve.stepPet')}>
            {myPets.length === 0 && <p className="mb-3 text-ink-700">{t('reserve.noPets')}</p>}
            <div role="radiogroup" aria-label={t('reserve.choosePet')} aria-invalid={!!errors.petId} className="grid gap-3 sm:grid-cols-2">
              {myPets.map((p) => {
                const issues = checkPetEligibility(facility, p);
                const selected = draft.petId === p.id;
                return (
                  <label
                    key={p.id}
                    className={`flex cursor-pointer gap-3 rounded-3xl border-2 p-3 transition has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral-700 ${
                      selected ? 'border-ink-900 bg-blush-50' : 'border-blush-200 hover:border-ink-500'
                    }`}
                  >
                    <input type="radio" name="pet" className="sr-only" checked={selected} onChange={() => set('petId', p.id)} />
                    <PetIllustration avatar={p.avatar} className="w-16 shrink-0" />
                    <span>
                      <span className="block font-display text-lg font-semibold">{p.name}</span>
                      <span className="block text-sm text-ink-700">
                        {t('reserve.petSummary', {
                          species: t(`common.species.${p.species}`),
                          age: formatAge(p.ageMonths),
                          neutered: p.isNeutered ? t('reserve.neutered') : t('reserve.notNeutered'),
                        })}
                      </span>
                      {issues.length > 0 ? (
                        <span className="mt-1 block text-sm font-semibold text-danger-700">{tm(issues[0]!.message)}</span>
                      ) : (
                        <span className="mt-1 block text-sm font-bold text-mint-700">{t('reserve.meetsBasics')}</span>
                      )}
                    </span>
                  </label>
                );
              })}
              <button type="button" onClick={() => setPetDialog(true)} className="flex min-h-24 items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-ink-500 font-bold hover:bg-blush-50">
                <Plus size={18} aria-hidden /> {t('reserve.addPet')}
              </button>
            </div>
            {errors.eligibility && <p className="mt-3 text-sm font-semibold text-danger-700">{errors.eligibility.map(tm).join(' ')}</p>}
          </Step>

          {/* 3. Stay options */}
          <Step n={3} title={t('reserve.stepOptions')}>
            <fieldset>
              <legend className="mb-2 font-bold">{t('reserve.accommodation')}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {facility.accommodationTypes.map((a: AccommodationType) => (
                  <OptionCard key={a} name="acc" checked={draft.accommodationType === a} onChange={() => set('accommodationType', a)} title={t(`common.accommodation.${a}`)} description={t(`common.accommodationHint.${a}`)} />
                ))}
              </div>
              {errors.accommodationType && <p className="mt-2 text-sm font-semibold text-danger-700">{tm(errors.accommodationType)}</p>}
            </fieldset>
            <fieldset className="mt-6">
              <legend className="mb-2 font-bold">{t('reserve.feeding')}</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {facility.feedingPolicies.map((f: FeedingPolicy) => (
                  <OptionCard key={f} name="feed" checked={draft.feedingPolicy === f} onChange={() => set('feedingPolicy', f)} title={t(`common.feeding.${f}`)} />
                ))}
              </div>
              {errors.feedingPolicy && <p className="mt-2 text-sm font-semibold text-danger-700">{tm(errors.feedingPolicy)}</p>}
            </fieldset>
          </Step>

          {/* 4. Requirements */}
          <Step n={4} title={t('reserve.stepRequirements', { name: facility.name })}>
            <p className="mb-3 text-sm text-ink-700">{t('reserve.requirementsIntro')}</p>
            <div className="space-y-3">
              {requirements.map((r) => (
                <CheckboxCard
                  key={r.key}
                  checked={draft.acknowledged.includes(r.key)}
                  onChange={(c) => set('acknowledged', c ? [...draft.acknowledged, r.key] : draft.acknowledged.filter((k) => k !== r.key))}
                  title={t(`reserve.requirement.${r.key}.title`)}
                  description={requirementDescription(r)}
                  invalid={!!errors.acknowledged && !draft.acknowledged.includes(r.key)}
                />
              ))}
            </div>
            {facility.policy.vaccinationDocumentRequired && (
              <div className={`mt-5 rounded-2xl border-2 border-dashed p-4 ${errors.vaccinationDocument ? 'border-danger-700' : 'border-ink-500'}`}>
                <p className="font-bold">{t('reserve.vaccinationRecord')}</p>
                {pet?.vaccinationDocument && !draft.vaccinationDocument ? (
                  <p className="mt-1 flex items-center gap-2 text-sm font-bold text-mint-700">
                    <FileCheck size={16} aria-hidden /> {t('reserve.usingSavedRecord', { pet: pet.name, file: pet.vaccinationDocument.fileName })}
                  </p>
                ) : (
                  <p className="text-sm text-ink-700">{t('reserve.recordRequiredBy', { name: facility.name })}</p>
                )}
                <label className="btn btn-ghost mt-3 cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral-700">
                  <Upload size={16} aria-hidden /> {draft.vaccinationDocument ? t('reserve.replaceFile') : needsDocument ? t('reserve.attachRecord') : t('reserve.attachNewer')}
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => attach(e.target.files?.[0])} />
                </label>
                {draft.vaccinationDocument && (
                  <p className="mt-2 flex items-center gap-2 text-sm font-bold text-mint-700">
                    <FileCheck size={16} aria-hidden /> {t('reserve.attached', { file: draft.vaccinationDocument.fileName })}
                  </p>
                )}
                {errors.vaccinationDocument && <p className="mt-2 text-sm font-semibold text-danger-700">{tm(errors.vaccinationDocument)}</p>}
              </div>
            )}
          </Step>

          <Step n={5} title={t('reserve.stepNotes')}>
            <TextArea label={t('reserve.notesLabel')} optional value={draft.notes} onChange={(e) => set('notes', e.target.value)} maxLength={500} placeholder={t('reserve.notesPlaceholder')} />
          </Step>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[2rem] border-2 border-ink-900 bg-cream p-6 shadow-[var(--shadow-sticker)]">
            <h2 className="text-2xl">{t('reserve.summary')}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label={t('reserve.rowFacility')} value={facility.name} />
              <Row label={t('reserve.rowPet')} value={pet?.name ?? '-'} />
              <Row label={t('reserve.rowDates')} value={datesOk ? t('common.dateRange', { from: formatDate(draft.checkIn), to: formatDate(draft.checkOut) }) : '-'} />
              <Row label={t('reserve.rowNights')} value={datesOk ? String(nights) : '-'} />
              <Row label={t('reserve.rowPerNight')} value={pet ? formatSar(priceFor(facility, pet.species)) : '-'} />
            </dl>
            <p className="mt-4 flex items-baseline justify-between border-t-2 border-dashed border-ink-900/25 pt-4">
              <span className="font-bold">{t('reserve.estimatedTotal')}</span>
              <span className="font-display text-2xl font-semibold">{total ? formatSar(total) : '-'}</span>
            </p>
            <p className="mt-1 text-xs text-ink-700">{t('reserve.paidDirectly')}</p>
            <button type="submit" className="btn btn-primary mt-5 w-full">
              {t('reserve.send')}
            </button>
          </div>
        </aside>
      </form>

      <Dialog open={petDialog} onClose={() => setPetDialog(false)} title={t('reserve.addPet')} size="lg">
        <PetForm
          onDone={(p) => {
            setPetDialog(false);
            if (p) set('petId', p.id);
          }}
        />
      </Dialog>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`} className="relative ps-14">
      <span aria-hidden className="absolute top-0 start-0 grid size-10 place-items-center rounded-full bg-ink-900 font-display text-lg font-semibold text-cream">
        {n}
      </span>
      <h2 id={`step-${n}`} className="mb-4 pt-1 text-2xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

function OptionCard({ name, checked, onChange, title, description }: { name: string; checked: boolean; onChange: () => void; title: string; description?: string }) {
  return (
    <label
      className={`block cursor-pointer rounded-2xl border-2 p-4 transition has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral-700 ${
        checked ? 'border-ink-900 bg-blush-50' : 'border-blush-200 hover:border-ink-500'
      }`}
    >
      <input type="radio" name={name} className="sr-only" checked={checked} onChange={onChange} />
      <span className="flex items-center gap-2 font-bold">
        <span aria-hidden className={`size-4 rounded-full border-2 border-ink-900 ${checked ? 'bg-coral-500' : ''}`} />
        {title}
      </span>
      {description && <span className="mt-1 block text-sm text-ink-700">{description}</span>}
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-ink-700">{label}</dt>
      <dd className="text-end font-bold">{value}</dd>
    </div>
  );
}

function Confirmation({ reservation, facility }: { reservation: Reservation; facility: BoardingFacility }) {
  const { myPets } = useApp();
  const { t } = useI18n();
  const pet = myPets.find((p) => p.id === reservation.petId);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6">
      <div className="relative mx-auto w-56">
        {pet && <PetIllustration avatar={{ ...pet.avatar, mood: 'content' }} animated label={t('reserve.petPleased', { name: pet.name })} className="w-full" />}
        <svg viewBox="0 0 60 44" className="float-up absolute -end-6 top-4 w-20" aria-hidden>
          <rect x="2" y="2" width="56" height="40" rx="6" fill="var(--color-butter-200)" stroke="var(--color-ink-900)" strokeWidth="3" />
          <path d="M4 6 L30 26 L56 6" fill="none" stroke="var(--color-ink-900)" strokeWidth="3" strokeLinejoin="round" />
          <path d="M30 34 c-4 -3 -8 -5 -8 -9 a4 4 0 0 1 8 -1 a4 4 0 0 1 8 1 c0 4 -4 6 -8 9 Z" fill="var(--color-coral-500)" />
        </svg>
      </div>
      <h1 className="heading-playful mt-6 text-4xl md:text-5xl">
        {t('reserve.sentTitle')}
        <span className="dot">{t('common.dot')}</span>
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-lg text-ink-700">
        {t('reserve.sentBody', { name: facility.name })}
        {facility.policy.preBoardingMeetingRequired && t('reserve.sentMeet')}
      </p>
      <div className="mx-auto mt-8 max-w-md rounded-[var(--radius-ticket)] border-2 border-ink-900 bg-cream p-6 text-start">
        <p className="inline-flex items-center gap-2 rounded-full bg-butter-200 px-3 py-1 text-sm font-bold text-warning-700">
          <Hourglass size={14} aria-hidden /> {t(`common.reservationStatus.${reservation.status}`)}
        </p>
        <dl className="mt-4 space-y-2 text-sm">
          <Row label={t('reserve.rowReference')} value={reservation.id.toUpperCase()} />
          <Row label={t('reserve.rowPet')} value={pet?.name ?? ''} />
          <Row label={t('reserve.rowCheckIn')} value={formatDate(reservation.checkIn)} />
          <Row label={t('reserve.rowCheckOut')} value={formatDate(reservation.checkOut)} />
          <Row label={t('reserve.rowAccommodation')} value={t(`common.accommodation.${reservation.accommodationType}`)} />
          <Row label={t('reserve.rowFeeding')} value={t(`common.feeding.${reservation.feedingPolicy}`)} />
          <Row label={t('reserve.estimatedTotal')} value={formatSar(reservation.estimatedTotalSar)} />
        </dl>
        <p className="mt-4 text-xs text-ink-700">{t('reserve.notConfirmed')}</p>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to={paths.accountSection('reservations')} className="btn btn-ink">
          {t('reserve.viewRequests')}
        </Link>
        <Link to={paths.stays} className="btn btn-ghost">
          {t('reserve.keepBrowsing')}
        </Link>
      </div>
    </div>
  );
}
