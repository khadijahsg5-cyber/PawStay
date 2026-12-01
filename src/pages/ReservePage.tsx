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
  RESERVATION_STATUS_LABEL,
  validateReservation,
  validateStayDates,
  type ReservationDraft,
  type ReservationErrors,
} from '@/features/boarding/logic';
import { createId, nowISO } from '@/services/id';
import { addDays, formatDate, isValidISODate, nightsBetween, todayISO } from '@/utils/dates';
import { ACCOMMODATION_HINT, ACCOMMODATION_LABEL, FEEDING_LABEL, formatAge, formatSar } from '@/utils/format';
import { NotFoundPage } from './NotFoundPage';

export function ReservePage() {
  const { facilityId } = useParams();
  const facility = FACILITIES.find((f) => f.id === facilityId);
  const { user } = useApp();
  const { openAuth } = useAuthUI();
  const [submitted, setSubmitted] = useState<Reservation | null>(null);

  if (!facility) return <NotFoundPage />;

  if (!user) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-20 text-center">
        <PetIllustration avatar={{ species: 'cat', coat: 'tuxedo', pattern: 'solid', mood: 'curious' }} animated className="w-40" />
        <h1 className="heading-playful text-4xl">
          who&apos;s asking<span className="dot">?</span>
        </h1>
        <p className="text-ink-700">Sign in to send a stay request to {facility.name}. You can use the ready-made demo account.</p>
        <button type="button" className="btn btn-ink" onClick={() => openAuth('signin', `Sign in to request a stay at ${facility.name}.`)}>
          Sign in to continue
        </button>
        <Link to={paths.stay(facility.id)} className="font-bold text-coral-700 underline">
          Back to {facility.name}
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
    toast('Stay request sent');
    window.scrollTo({ top: 0 });
    onSubmitted(reservation);
  };

  const errorList = Object.values(errors).filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link to={paths.stay(facility.id)} className="inline-flex items-center gap-1 font-bold text-ink-700 hover:text-coral-700">
        <ArrowLeft size={16} aria-hidden /> {facility.name}
      </Link>
      <h1 className="heading-playful mt-3 text-4xl md:text-5xl">
        request a stay<span className="dot">.</span>
      </h1>
      <p className="mt-2 max-w-2xl text-ink-700">
        This sends a <strong>request</strong> to {facility.name}. It is not a confirmed booking until the facility accepts it. No payment is taken.
      </p>

      {errorList.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="mt-6 rounded-3xl border-2 border-danger-700 bg-blush-50 p-5 outline-none">
          <h2 className="text-xl text-danger-700">Please check a few things</h2>
          <ul className="mt-2 list-disc pl-5 text-ink-800">
            {errorList.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <form noValidate onSubmit={submit} className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-10">
          {/* 1. Dates */}
          <Step n={1} title="Dates">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold">
                Check-in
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
                Check-out
                <input type="date" min={draft.checkIn || today} value={draft.checkOut} aria-invalid={!!errors.checkOut} onChange={(e) => set('checkOut', e.target.value)} className="field mt-1" />
              </label>
            </div>
            <p className="mt-2 text-sm text-ink-700">
              {datesOk ? (
                freeSpacesForStay(facility, draft.checkIn, draft.checkOut) > 0 ? (
                  <span className="font-bold text-mint-700">Space available for these {nights} nights.</span>
                ) : (
                  <span className="font-bold text-danger-700">Fully booked on at least one of these nights.</span>
                )
              ) : (
                (dateErrors.checkIn ?? dateErrors.checkOut)
              )}
            </p>
            <p className="mt-1 text-xs text-ink-700">
              Check-in {facility.policy.checkIn.from}-{facility.policy.checkIn.until} · stays of {facility.policy.minimumNights}-{facility.policy.maximumNights} nights
            </p>
          </Step>

          {/* 2. Pet */}
          <Step n={2} title="Who's staying?">
            {myPets.length === 0 && <p className="mb-3 text-ink-700">You haven&apos;t added any pets yet.</p>}
            <div role="radiogroup" aria-label="Choose a pet" aria-invalid={!!errors.petId} className="grid gap-3 sm:grid-cols-2">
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
                        {p.species === 'cat' ? 'Cat' : 'Dog'} · {formatAge(p.ageMonths)} · {p.isNeutered ? 'neutered' : 'not neutered'}
                      </span>
                      {issues.length > 0 ? (
                        <span className="mt-1 block text-sm font-semibold text-danger-700">{issues[0]!.message}</span>
                      ) : (
                        <span className="mt-1 block text-sm font-bold text-mint-700">Meets the basic requirements</span>
                      )}
                    </span>
                  </label>
                );
              })}
              <button type="button" onClick={() => setPetDialog(true)} className="flex min-h-24 items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-ink-500 font-bold hover:bg-blush-50">
                <Plus size={18} aria-hidden /> Add a pet
              </button>
            </div>
            {errors.eligibility && <p className="mt-3 text-sm font-semibold text-danger-700">{errors.eligibility}</p>}
          </Step>

          {/* 3. Stay options */}
          <Step n={3} title="Room & food">
            <fieldset>
              <legend className="mb-2 font-bold">Accommodation</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {facility.accommodationTypes.map((a: AccommodationType) => (
                  <OptionCard key={a} name="acc" checked={draft.accommodationType === a} onChange={() => set('accommodationType', a)} title={ACCOMMODATION_LABEL[a]} description={ACCOMMODATION_HINT[a]} />
                ))}
              </div>
              {errors.accommodationType && <p className="mt-2 text-sm font-semibold text-danger-700">{errors.accommodationType}</p>}
            </fieldset>
            <fieldset className="mt-6">
              <legend className="mb-2 font-bold">Feeding</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {facility.feedingPolicies.map((f: FeedingPolicy) => (
                  <OptionCard key={f} name="feed" checked={draft.feedingPolicy === f} onChange={() => set('feedingPolicy', f)} title={FEEDING_LABEL[f]} />
                ))}
              </div>
              {errors.feedingPolicy && <p className="mt-2 text-sm font-semibold text-danger-700">{errors.feedingPolicy}</p>}
            </fieldset>
          </Step>

          {/* 4. Requirements */}
          <Step n={4} title={`${facility.name}'s requirements`}>
            <p className="mb-3 text-sm text-ink-700">Please read and confirm each one. These are set by the facility, not by PawStay.</p>
            <div className="space-y-3">
              {requirements.map((r) => (
                <CheckboxCard
                  key={r.key}
                  checked={draft.acknowledged.includes(r.key)}
                  onChange={(c) => set('acknowledged', c ? [...draft.acknowledged, r.key] : draft.acknowledged.filter((k) => k !== r.key))}
                  title={r.title}
                  description={r.description}
                  invalid={!!errors.acknowledged && !draft.acknowledged.includes(r.key)}
                />
              ))}
            </div>
            {facility.policy.vaccinationDocumentRequired && (
              <div className={`mt-5 rounded-2xl border-2 border-dashed p-4 ${errors.vaccinationDocument ? 'border-danger-700' : 'border-ink-500'}`}>
                <p className="font-bold">Vaccination record</p>
                {pet?.vaccinationDocument && !draft.vaccinationDocument ? (
                  <p className="mt-1 flex items-center gap-2 text-sm font-bold text-mint-700">
                    <FileCheck size={16} aria-hidden /> Using {pet.name}&apos;s saved record: {pet.vaccinationDocument.fileName}
                  </p>
                ) : (
                  <p className="text-sm text-ink-700">Required by {facility.name}. Prototype: only the file name is kept; nothing is uploaded.</p>
                )}
                <label className="btn btn-ghost mt-3 cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral-700">
                  <Upload size={16} aria-hidden /> {draft.vaccinationDocument ? 'Replace file' : needsDocument ? 'Attach record' : 'Attach a newer record'}
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => attach(e.target.files?.[0])} />
                </label>
                {draft.vaccinationDocument && (
                  <p className="mt-2 flex items-center gap-2 text-sm font-bold text-mint-700">
                    <FileCheck size={16} aria-hidden /> {draft.vaccinationDocument.fileName} attached
                  </p>
                )}
                {errors.vaccinationDocument && <p className="mt-2 text-sm font-semibold text-danger-700">{errors.vaccinationDocument}</p>}
              </div>
            )}
          </Step>

          <Step n={5} title="Anything else?">
            <TextArea label="Notes for the facility" optional value={draft.notes} onChange={(e) => set('notes', e.target.value)} maxLength={500} placeholder="Routines, favourite toys, pickup plans..." />
          </Step>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[2rem] border-2 border-ink-900 bg-cream p-6 shadow-[var(--shadow-sticker)]">
            <h2 className="text-2xl">Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Facility" value={facility.name} />
              <Row label="Pet" value={pet?.name ?? '-'} />
              <Row label="Dates" value={datesOk ? `${formatDate(draft.checkIn)} → ${formatDate(draft.checkOut)}` : '-'} />
              <Row label="Nights" value={datesOk ? String(nights) : '-'} />
              <Row label="Per night" value={pet ? formatSar(priceFor(facility, pet.species)) : '-'} />
            </dl>
            <p className="mt-4 flex items-baseline justify-between border-t-2 border-dashed border-ink-900/25 pt-4">
              <span className="font-bold">Estimated total</span>
              <span className="font-display text-2xl font-semibold">{total ? formatSar(total) : '-'}</span>
            </p>
            <p className="mt-1 text-xs text-ink-700">Paid directly to the facility if they confirm. Extras are not included.</p>
            <button type="submit" className="btn btn-primary mt-5 w-full">
              Send request
            </button>
          </div>
        </aside>
      </form>

      <Dialog open={petDialog} onClose={() => setPetDialog(false)} title="Add a pet" size="lg">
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
    <section aria-labelledby={`step-${n}`} className="relative pl-14">
      <span aria-hidden className="absolute top-0 left-0 grid size-10 place-items-center rounded-full bg-ink-900 font-display text-lg font-semibold text-cream">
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
      <dd className="text-right font-bold">{value}</dd>
    </div>
  );
}

function Confirmation({ reservation, facility }: { reservation: Reservation; facility: BoardingFacility }) {
  const { myPets } = useApp();
  const pet = myPets.find((p) => p.id === reservation.petId);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6">
      <div className="relative mx-auto w-56">
        {pet && <PetIllustration avatar={{ ...pet.avatar, mood: 'content' }} animated label={`${pet.name} looking pleased`} className="w-full" />}
        <svg viewBox="0 0 60 44" className="float-up absolute -right-6 top-4 w-20" aria-hidden>
          <rect x="2" y="2" width="56" height="40" rx="6" fill="var(--color-butter-200)" stroke="var(--color-ink-900)" strokeWidth="3" />
          <path d="M4 6 L30 26 L56 6" fill="none" stroke="var(--color-ink-900)" strokeWidth="3" strokeLinejoin="round" />
          <path d="M30 34 c-4 -3 -8 -5 -8 -9 a4 4 0 0 1 8 -1 a4 4 0 0 1 8 1 c0 4 -4 6 -8 9 Z" fill="var(--color-coral-500)" />
        </svg>
      </div>
      <h1 className="heading-playful mt-6 text-4xl md:text-5xl">
        request sent<span className="dot">.</span>
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-lg text-ink-700">
        {facility.name} will review your request and contact you to confirm.
        {facility.policy.preBoardingMeetingRequired && ' They will also arrange a meet-and-greet visit first.'}
      </p>
      <div className="mx-auto mt-8 max-w-md rounded-[var(--radius-ticket)] border-2 border-ink-900 bg-cream p-6 text-left">
        <p className="inline-flex items-center gap-2 rounded-full bg-butter-200 px-3 py-1 text-sm font-bold text-warning-700">
          <Hourglass size={14} aria-hidden /> {RESERVATION_STATUS_LABEL[reservation.status]}
        </p>
        <dl className="mt-4 space-y-2 text-sm">
          <Row label="Reference" value={reservation.id.toUpperCase()} />
          <Row label="Pet" value={pet?.name ?? ''} />
          <Row label="Check-in" value={formatDate(reservation.checkIn)} />
          <Row label="Check-out" value={formatDate(reservation.checkOut)} />
          <Row label="Accommodation" value={ACCOMMODATION_LABEL[reservation.accommodationType]} />
          <Row label="Feeding" value={FEEDING_LABEL[reservation.feedingPolicy]} />
          <Row label="Estimated total" value={formatSar(reservation.estimatedTotalSar)} />
        </dl>
        <p className="mt-4 text-xs text-ink-700">This is not a confirmed booking yet, and nothing has been charged.</p>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to={paths.accountSection('reservations')} className="btn btn-ink">
          View my stay requests
        </Link>
        <Link to={paths.stays} className="btn btn-ghost">
          Keep browsing
        </Link>
      </div>
    </div>
  );
}
