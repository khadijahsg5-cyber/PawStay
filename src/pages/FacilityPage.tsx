import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { ArrowLeft, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { FACILITIES } from '@/data/facilities';
import { paths } from '@/app/paths';
import { FacilityScene } from '@/components/illustrations/scenes';
import { DemoBadge, SaveToggle } from '@/components/ui/misc';
import { RatingPaws } from '@/components/ui/Rating';
import { useApp } from '@/context/AppStore';
import { useSave } from '@/features/account/useSave';
import { AccommodationAndFeeding, Requirements, ServicesAndHours } from '@/features/boarding/FacilityDetails';
import { estimateTotal, freeSpacesForStay, priceFor, validateStayDates } from '@/features/boarding/logic';
import { ReviewSection } from '@/features/reviews/ReviewSection';
import { ratingSummary } from '@/features/reviews/logic';
import { addDays, isValidISODate, nightsBetween, todayISO } from '@/utils/dates';
import { formatSar } from '@/utils/format';
import { NotFoundPage } from './NotFoundPage';

export function FacilityPage() {
  const { facilityId } = useParams();
  const facility = FACILITIES.find((f) => f.id === facilityId);
  if (!facility) return <NotFoundPage />;
  return <FacilityProfile key={facility.id} facilityId={facility.id} />;
}

function FacilityProfile({ facilityId }: { facilityId: string }) {
  const facility = FACILITIES.find((f) => f.id === facilityId)!;
  const { reviews } = useApp();
  const { saved, toggle } = useSave('facility', facility.id, facility.name);
  const summary = ratingSummary(reviews, 'facility', facility.id);

  return (
    <article className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to={paths.stays} className="inline-flex items-center gap-1 font-bold text-ink-700 hover:text-coral-700">
        <ArrowLeft size={16} aria-hidden /> All stays
      </Link>

      <header className="mt-4 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="overflow-hidden rounded-[2.5rem_2.5rem_2.5rem_0.75rem] border-2 border-ink-900">
          <FacilityScene sceneKey={facility.sceneKey} className="block aspect-[16/9] w-full" label={`Illustration of ${facility.name}`} />
        </div>
        <div className="flex flex-col justify-end">
          <div className="flex flex-wrap items-center gap-2">
            <DemoBadge />
            {facility.acceptedSpecies.includes('dog') ? <span className="chip bg-mint-200">Cats &amp; dogs</span> : <span className="chip">Cats only</span>}
          </div>
          <h1 className="mt-3 text-4xl md:text-5xl">{facility.name}</h1>
          <p className="mt-2 flex items-center gap-1 font-bold text-ink-700">
            <MapPin size={16} aria-hidden /> {facility.location.district}, Jeddah
          </p>
          <RatingPaws value={summary.average} count={summary.count} size={20} className="mt-3" />
          <p className="mt-4 text-lg text-ink-800">{facility.description}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <SaveToggle saved={saved} onToggle={toggle} label={facility.name} variant="button" />
            <a href="#reserve" className="btn btn-primary lg:hidden">
              Request a stay
            </a>
          </div>
        </div>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_360px]">
        <div className="space-y-14">
          <AccommodationAndFeeding facility={facility} />
          <Requirements facility={facility} />
          <ServicesAndHours facility={facility} />
          <section aria-labelledby="contact" className="rounded-3xl border-2 border-blush-200 p-6">
            <h2 id="contact" className="text-3xl">
              Contact &amp; location
            </h2>
            <p className="mt-2 text-ink-700">{facility.location.address}</p>
            <ul className="mt-4 flex flex-wrap gap-3">
              <li>
                <a className="btn btn-ghost" href={`tel:${facility.contact.phone.replace(/\s/g, '')}`}>
                  <Phone size={16} aria-hidden /> {facility.contact.phone}
                </a>
              </li>
              {facility.contact.whatsapp && (
                <li>
                  <span className="btn btn-ghost cursor-default">
                    <MessageCircle size={16} aria-hidden /> WhatsApp {facility.contact.whatsapp}
                  </span>
                </li>
              )}
              {facility.contact.email && (
                <li>
                  <a className="btn btn-ghost" href={`mailto:${facility.contact.email}`}>
                    <Mail size={16} aria-hidden /> {facility.contact.email}
                  </a>
                </li>
              )}
            </ul>
            <p className="mt-3 text-xs text-ink-700">Fictional contact details for demonstration.</p>
          </section>
          <ReviewSection targetType="facility" targetId={facility.id} placeName={facility.name} />
        </div>
        <aside id="reserve" aria-label="Request a stay" className="lg:sticky lg:top-24 lg:self-start">
          <ReserveBox facilityId={facility.id} />
        </aside>
      </div>
    </article>
  );
}

function ReserveBox({ facilityId }: { facilityId: string }) {
  const facility = FACILITIES.find((f) => f.id === facilityId)!;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const today = todayISO();
  const initialIn = params.get('checkIn') ?? '';
  const initialOut = params.get('checkOut') ?? '';
  const [checkIn, setCheckIn] = useState(isValidISODate(initialIn) ? initialIn : '');
  const [checkOut, setCheckOut] = useState(isValidISODate(initialOut) ? initialOut : '');
  const [species, setSpecies] = useState(facility.acceptedSpecies[0]!);
  const [touched, setTouched] = useState(false);

  const errors = validateStayDates(checkIn, checkOut, today, facility.policy);
  const valid = !errors.checkIn && !errors.checkOut;
  const free = valid ? freeSpacesForStay(facility, checkIn, checkOut) : null;
  const total = valid ? estimateTotal(facility, species, checkIn, checkOut) : 0;

  const go = () => {
    setTouched(true);
    if (!valid || free === 0) return;
    navigate(`${paths.reserve(facility.id)}?checkIn=${checkIn}&checkOut=${checkOut}`);
  };

  return (
    <div className="rounded-[2rem] border-2 border-ink-900 bg-cream p-6 shadow-[var(--shadow-sticker)]">
      <p className="font-display text-3xl font-semibold">
        {formatSar(priceFor(facility, species))} <span className="text-base font-normal text-ink-700">/ night</span>
      </p>
      {facility.acceptedSpecies.length > 1 && (
        <div className="mt-3 flex gap-2 text-sm" role="radiogroup" aria-label="Price for">
          {facility.acceptedSpecies.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={species === s} onClick={() => setSpecies(s)} className={`rounded-full px-3 py-1 font-bold ${species === s ? 'bg-ink-900 text-cream' : 'bg-blush-100'}`}>
              {s === 'cat' ? 'Cat' : 'Dog'}
            </button>
          ))}
        </div>
      )}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <label className="text-sm font-bold">
          Check-in
          <input
            type="date"
            min={today}
            value={checkIn}
            aria-invalid={touched && !!errors.checkIn}
            onChange={(e) => {
              setCheckIn(e.target.value);
              if (e.target.value && (!checkOut || checkOut <= e.target.value)) setCheckOut(addDays(e.target.value, Math.max(3, facility.policy.minimumNights)));
            }}
            className="field mt-1 !px-2"
          />
        </label>
        <label className="text-sm font-bold">
          Check-out
          <input type="date" min={checkIn || today} value={checkOut} aria-invalid={touched && !!errors.checkOut} onChange={(e) => setCheckOut(e.target.value)} className="field mt-1 !px-2" />
        </label>
      </div>
      {touched && (errors.checkIn || errors.checkOut) && (
        <p role="alert" className="mt-2 text-sm font-semibold text-danger-700">
          {errors.checkIn ?? errors.checkOut}
        </p>
      )}
      {valid && (
        <div className="mt-4 rounded-2xl bg-blush-50 p-3 text-sm" aria-live="polite">
          <p className="flex justify-between">
            <span>
              {formatSar(priceFor(facility, species))} × {nightsBetween(checkIn, checkOut)} nights
            </span>
            <strong>{formatSar(total)}</strong>
          </p>
          <p className={`mt-1 font-bold ${free! > 0 ? 'text-mint-700' : 'text-danger-700'}`}>
            {free! > 0 ? `${free} ${free === 1 ? 'space' : 'spaces'} available` : 'Fully booked on at least one night'}
          </p>
        </div>
      )}
      <button type="button" onClick={go} className="btn btn-primary mt-5 w-full" disabled={valid && free === 0}>
        Request a stay
      </button>
      <p className="mt-3 text-xs text-ink-700">
        No payment on PawStay. {facility.name} reviews your request and confirms with you directly. Prices are estimates.
      </p>
    </div>
  );
}
