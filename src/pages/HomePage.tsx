import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, BadgeCheck, HandCoins, Siren } from 'lucide-react';
import type { AccommodationType } from '@/types/models';
import { paths } from '@/app/paths';
import { FACILITIES } from '@/data/facilities';
import { CLINICS } from '@/data/clinics';
import { useApp } from '@/context/AppStore';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { FacilityScene, SleepingCat } from '@/components/illustrations/scenes';
import { RatingPaws } from '@/components/ui/Rating';
import { DemoBadge } from '@/components/ui/misc';
import { StaySearch } from '@/features/boarding/StaySearch';
import { useRatings } from '@/features/reviews/useRatings';
import { isClinicOpen } from '@/features/veterinary/logic';
import { ACCOMMODATION_HINT, ACCOMMODATION_LABEL, formatAge, formatSar } from '@/utils/format';

// The yarn animation pulls in the motion library, so it loads after the page
// content is already visible.
const YarnTrail = lazy(() => import('@/features/home/YarnTrail').then((m) => ({ default: m.YarnTrail })));

export function HomePage() {
  return (
    <div className="relative">
      <Suspense fallback={null}>
        <YarnTrail />
      </Suspense>
      <div className="relative z-10">
        <Hero />
        <HowItWorks />
        <AccommodationExplorer />
        <FeaturedStays />
        <AdoptionTeaser />
        <VetTeaser />
        <Promise />
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section aria-labelledby="hero-title" className="mx-auto max-w-7xl px-4 pt-10 pb-20 sm:px-6 md:pt-16">
      <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-blush-100 px-4 py-1.5 text-sm font-bold">
            <span className="size-2 rounded-full bg-coral-500" /> Pet boarding in Jeddah, made comparable
          </p>
          <h1 id="hero-title" className="heading-playful text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">
            a cozy stay for your cat while you&apos;re away<span className="dot">.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink-700">
            Compare boarding by price, room type, feeding and house rules, then send a stay request in a few taps. Dogs are welcome where facilities accept
            them.
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute inset-x-6 bottom-2 h-40 rounded-[50%] bg-blush-200" />
          <div className="relative">
            <PetIllustration
              avatar={{ species: 'cat', coat: 'cream', pattern: 'solid', mood: 'grumpy' }}
              label="An unimpressed cream cat waiting for you to book its holiday"
              animated
              className="mx-auto w-72"
            />
            <p className="absolute -top-2 -left-2 max-w-40 rotate-[-6deg] rounded-2xl rounded-bl-sm bg-ink-900 px-3 py-2 font-display text-sm text-cream sm:-left-10">
              &ldquo;human, finally. where am I staying?&rdquo;
            </p>
          </div>
        </div>
      </div>
      <div className="mt-10">
        <StaySearch />
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { n: '01', title: 'compare', body: 'Filter by district, dates, price, room type, feeding and requirements like meet-and-greets.' },
    { n: '02', title: 'check the house rules', body: 'Every facility sets its own vaccination, health and behavior requirements. We show them up front.' },
    { n: '03', title: 'send a request', body: 'Pick your pet, confirm the requirements and send a request. The facility confirms with you directly.' },
  ];
  return (
    <section aria-labelledby="how-title" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 id="how-title" className="heading-playful max-w-xl text-4xl md:text-5xl">
        three steps, no surprises<span className="dot">.</span>
      </h2>
      <ol className="mt-10 grid gap-6 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.n} className={`relative rounded-[var(--radius-blob)] bg-cream p-6 ${i === 1 ? 'md:translate-y-10' : ''} ${i === 2 ? 'md:translate-y-20' : ''} border-2 border-blush-200`}>
            <span className="font-display text-6xl font-semibold text-coral-500">{s.n}</span>
            <h3 className="heading-playful mt-2 text-2xl">{s.title}</h3>
            <p className="mt-2 text-ink-700">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function AccommodationExplorer() {
  const types: AccommodationType[] = ['private-enclosure', 'private-room', 'free-roam', 'supervised-group-play', 'individual-care'];
  const [active, setActive] = useState<AccommodationType>('private-room');
  const scene: Record<AccommodationType, string> = {
    'private-enclosure': 'condo',
    'private-room': 'suite',
    'free-roam': 'lounge',
    'supervised-group-play': 'playroom',
    'individual-care': 'garden',
  };
  const count = FACILITIES.filter((f) => f.accommodationTypes.includes(active)).length;
  return (
    <section aria-labelledby="acc-title" className="mt-24 bg-blush-100 py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 id="acc-title" className="heading-playful text-4xl md:text-5xl">
            how does your cat like to stay<span className="dot">?</span>
          </h2>
          <p className="mt-3 text-lg text-ink-700">Some cats want a room of their own; others want friends. Pick a style to see what it means.</p>
          <div role="radiogroup" aria-label="Accommodation style" className="mt-6 flex flex-wrap gap-2">
            {types.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={active === t}
                onClick={() => setActive(t)}
                className={`rounded-full border-2 px-4 py-2 font-bold transition ${active === t ? 'border-ink-900 bg-ink-900 text-cream' : 'border-ink-900/20 bg-cream hover:border-ink-900'}`}
              >
                {ACCOMMODATION_LABEL[t]}
              </button>
            ))}
          </div>
          <p className="mt-6 text-lg" aria-live="polite">
            {ACCOMMODATION_HINT[active]}
          </p>
          <Link to={`${paths.stays}?accommodation=${active}`} className="btn btn-ink mt-6">
            See {count} {count === 1 ? 'stay' : 'stays'} with {ACCOMMODATION_LABEL[active].toLowerCase()} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <div className="overflow-hidden rounded-[2.5rem_2.5rem_2.5rem_0.75rem] border-2 border-ink-900">
          <FacilityScene key={active} sceneKey={scene[active]} className="block aspect-[8/5] w-full" label={`Illustration of ${ACCOMMODATION_LABEL[active].toLowerCase()}`} />
        </div>
      </div>
    </section>
  );
}

function FeaturedStays() {
  const ids = FACILITIES.map((f) => f.id);
  const ratings = useRatings('facility', ids);
  const featured = useMemo(() => [...FACILITIES].sort((a, b) => (ratings[b.id]?.average ?? 0) - (ratings[a.id]?.average ?? 0)).slice(0, 3), [ratings]);
  return (
    <section aria-labelledby="featured-title" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="featured-title" className="heading-playful text-4xl md:text-5xl">
          loved by local cats<span className="dot">.</span>
        </h2>
        <DemoBadge />
      </div>
      <ul className="mt-10 space-y-5">
        {featured.map((f, i) => (
          <li key={f.id}>
            <Link
              to={paths.stay(f.id)}
              className={`group grid items-center gap-5 rounded-[var(--radius-ticket)] border-2 border-ink-900 bg-cream p-3 transition hover:-translate-y-1 hover:shadow-[var(--shadow-sticker)] sm:grid-cols-[200px_1fr_auto] ${
                i === 1 ? 'md:ml-16' : i === 2 ? 'md:ml-32' : ''
              }`}
            >
              <FacilityScene sceneKey={f.sceneKey} className="aspect-[8/5] w-full rounded-xl sm:w-[200px]" />
              <div>
                <h3 className="text-2xl group-hover:text-coral-700">{f.name}</h3>
                <p className="text-sm font-bold text-ink-700">{f.location.district}</p>
                <p className="mt-1 text-ink-700">{f.tagline}</p>
                <RatingPaws value={ratings[f.id]?.average ?? 0} count={ratings[f.id]?.count} className="mt-2" />
              </div>
              <div className="border-dashed border-ink-900/30 px-4 text-right sm:border-l-2">
                <p className="font-display text-3xl font-semibold">{formatSar(f.pricePerNightSar)}</p>
                <p className="text-sm text-ink-700">per night</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <Link to={paths.stays} className="btn btn-primary mt-10">
        Compare all {FACILITIES.length} stays <ArrowRight size={18} aria-hidden />
      </Link>
    </section>
  );
}

function AdoptionTeaser() {
  const { listings } = useApp();
  const available = listings.filter((l) => l.status === 'available').slice(0, 5);
  return (
    <section aria-labelledby="adopt-title" className="bg-ink-900 py-20 text-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="adopt-title" className="heading-playful text-4xl md:text-5xl">
          looking for a lap<span className="text-coral-500">.</span>
        </h2>
        <p className="mt-3 max-w-xl text-lg text-cream/85">
          Neighbours, rescuers and facilities share pets who need a new home. Adoption on PawStay is always free.
        </p>
        <ul className="mt-10 flex gap-5 overflow-x-auto pb-4">
          {available.map((l, i) => (
            <li key={l.id} className={`shrink-0 ${i % 2 ? 'mt-8' : ''}`}>
              <Link to={paths.adoptionListing(l.id)} className="group block w-40 text-center">
                <div className={`rounded-full bg-cream p-3 transition group-hover:scale-105 ${i % 2 ? 'rotate-3' : '-rotate-3'}`}>
                  <PetIllustration avatar={l.avatar} label={`${l.petName}, ${l.breed}`} animated className="w-full" />
                </div>
                <p className="mt-3 font-display text-xl font-semibold group-hover:text-coral-300">{l.petName}</p>
                <p className="text-sm text-cream/75">
                  {formatAge(l.ageMonths)} · {l.district}
                </p>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={paths.adoption} className="btn btn-primary">
            Meet them all <ArrowRight size={18} aria-hidden />
          </Link>
          <Link to={paths.newListing} className="btn border-2 border-cream text-cream hover:bg-cream hover:text-ink-900">
            Rehome a pet
          </Link>
        </div>
      </div>
    </section>
  );
}

function VetTeaser() {
  const now = new Date();
  const openNow = CLINICS.filter((c) => isClinicOpen(c, now)).length;
  const emergency = CLINICS.filter((c) => c.emergency.available).length;
  return (
    <section aria-labelledby="vet-title" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="grid items-center gap-10 rounded-[3rem_3rem_3rem_1rem] bg-mint-200 p-8 md:grid-cols-[1fr_auto] md:p-12">
        <div>
          <h2 id="vet-title" className="heading-playful text-4xl md:text-5xl">
            a vet, when it matters<span className="dot">.</span>
          </h2>
          <p className="mt-3 max-w-xl text-lg text-ink-800">
            Find clinics by service, species and opening hours, and see which ones handle emergencies. Read reviews from other PawStay owners.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={`${paths.vets}?openNow=1`} className="btn btn-ink">
              {openNow} {openNow === 1 ? 'clinic' : 'clinics'} open now
            </Link>
            <Link to={`${paths.vets}?emergency=1`} className="btn btn-ghost">
              <Siren size={18} aria-hidden /> {emergency} with emergency care
            </Link>
          </div>
        </div>
        <PetIllustration avatar={{ species: 'cat', coat: 'smoke', pattern: 'tabby', mood: 'sleepy' }} className="mx-auto w-48" animated />
      </div>
    </section>
  );
}

function Promise() {
  const items = [
    { icon: HandCoins, title: 'No payments, no fees', body: 'PawStay never handles money. Prices are shown so you can compare; you pay the facility directly.' },
    { icon: BadgeCheck, title: 'Requests, not instant bookings', body: 'Each facility reviews your request and confirms with you, so their own rules are respected.' },
  ];
  return (
    <section aria-labelledby="promise-title" className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6">
      <h2 id="promise-title" className="sr-only">
        How PawStay works with providers
      </h2>
      <div className="grid gap-8 md:grid-cols-[1fr_1fr_auto] md:items-end">
        {items.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex gap-4">
            <Icon size={28} className="shrink-0 text-coral-700" aria-hidden />
            <div>
              <h3 className="text-xl">{title}</h3>
              <p className="mt-1 text-ink-700">{body}</p>
            </div>
          </div>
        ))}
        <SleepingCat coat="ginger" className="mx-auto w-48" label="A ginger cat asleep at the end of the yarn" />
      </div>
    </section>
  );
}
