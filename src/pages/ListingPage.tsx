import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Check, CircleCheck, HelpCircle, Pencil, Trash, X } from 'lucide-react';
import type { ListingStatus } from '@/types/models';
import { paths } from '@/app/paths';
import { useApp } from '@/context/AppStore';
import { useToast } from '@/context/ToastContext';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DemoBadge, SaveToggle } from '@/components/ui/misc';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { useAuthUI } from '@/features/account/AuthDialog';
import { useSave } from '@/features/account/useSave';
import { InquiryForm } from '@/features/adoption/InquiryForm';
import { canTransition, inquiryBlocker } from '@/features/adoption/logic';
import { formatAge, LISTER_LABEL } from '@/utils/format';
import { formatDateTime } from '@/utils/dates';
import { NotFoundPage } from './NotFoundPage';

export function ListingPage() {
  const { listingId } = useParams();
  const { listings } = useApp();
  const listing = listings.find((l) => l.id === listingId);
  if (!listing) return <NotFoundPage />;
  return <ListingProfile key={listing.id} listingId={listing.id} />;
}

function Compat({ label, value }: { label: string; value: boolean | 'unknown' }) {
  const Icon = value === true ? Check : value === false ? X : HelpCircle;
  return (
    <li className="flex items-center gap-2">
      <span className={`grid size-7 place-items-center rounded-full ${value === true ? 'bg-mint-200 text-mint-700' : value === false ? 'bg-blush-100 text-danger-700' : 'bg-butter-200 text-warning-700'}`}>
        <Icon size={15} aria-hidden />
      </span>
      {label}: <strong>{value === true ? 'Yes' : value === false ? 'No' : 'Not sure'}</strong>
    </li>
  );
}

function ListingProfile({ listingId }: { listingId: string }) {
  const { listings, user, inquiries, setListingStatus, removeListing } = useApp();
  const listing = listings.find((l) => l.id === listingId)!;
  const { requireAuth } = useAuthUI();
  const toast = useToast();
  const navigate = useNavigate();
  const { saved, toggle } = useSave('listing', listing.id, listing.petName);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [confirm, setConfirm] = useState<'remove' | 'adopted' | null>(null);

  const isOwner = user?.id === listing.listerId;
  const blocker = inquiryBlocker(listing, user?.id ?? null, inquiries);
  const myInquiry = inquiries.find((i) => i.listingId === listing.id && i.userId === user?.id && i.status === 'sent');

  const changeStatus = (status: ListingStatus) => {
    const res = setListingStatus(listing.id, status);
    toast(res.ok ? (status === 'adopted' ? `Congratulations! ${listing.petName} is marked as adopted.` : `Status changed to ${status}`) : res.error, res.ok ? 'success' : 'error');
  };

  const startInquiry = () => {
    const open = () => setInquiryOpen(true);
    if (requireAuth(`Sign in to contact the lister about ${listing.petName}.`, open)) open();
  };

  return (
    <article className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link to={paths.adoption} className="inline-flex items-center gap-1 font-bold text-ink-700 hover:text-coral-700">
        <ArrowLeft size={16} aria-hidden /> All pets
      </Link>

      {isOwner && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-3xl border-2 border-ink-900 bg-butter-200 p-4">
          <p className="font-bold">This is your listing · status: {listing.status}</p>
          <div className="ml-auto flex flex-wrap gap-2">
            {listing.status !== 'adopted' && (
              <Link to={paths.editListing(listing.id)} className="btn btn-ghost !min-h-10">
                <Pencil size={15} aria-hidden /> Edit
              </Link>
            )}
            {canTransition(listing.status, 'pending') && (
              <button type="button" className="btn btn-ghost !min-h-10" onClick={() => changeStatus('pending')}>
                Mark pending
              </button>
            )}
            {canTransition(listing.status, 'available') && (
              <button type="button" className="btn btn-ghost !min-h-10" onClick={() => changeStatus('available')}>
                Mark available
              </button>
            )}
            {canTransition(listing.status, 'adopted') && (
              <button type="button" className="btn btn-ink !min-h-10" onClick={() => setConfirm('adopted')}>
                <CircleCheck size={15} aria-hidden /> Mark adopted
              </button>
            )}
            <button type="button" className="btn !min-h-10 text-danger-700 hover:bg-blush-100" onClick={() => setConfirm('remove')}>
              <Trash size={15} aria-hidden /> Remove
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-10 lg:grid-cols-[400px_1fr]">
        <div>
          <div className="relative rounded-[3rem_3rem_3rem_1rem] bg-blush-100 p-8">
            <PetIllustration avatar={listing.avatar} label={`Illustration of ${listing.petName}`} animated className="mx-auto w-full max-w-72" />
            {listing.status !== 'available' && (
              <span className={`absolute top-5 left-5 rounded-full px-3 py-1 text-sm font-extrabold uppercase ${listing.status === 'adopted' ? 'bg-mint-700 text-cream' : 'bg-ink-900 text-cream'}`}>
                {listing.status === 'adopted' ? 'Adopted ♥' : 'Adoption pending'}
              </span>
            )}
          </div>
          <div className="mt-5 rounded-3xl border-2 border-ink-900 p-5">
            {listing.status === 'adopted' ? (
              <p className="font-bold text-mint-700">{listing.petName} has found a home. Thank you, community!</p>
            ) : isOwner ? (
              <p className="text-ink-700">Adopters will contact you through your chosen contact methods.</p>
            ) : myInquiry ? (
              <p className="font-bold text-mint-700">You sent an inquiry on {formatDateTime(myInquiry.createdAt)}. The lister will get back to you.</p>
            ) : (
              <>
                <button type="button" className="btn btn-primary w-full" onClick={startInquiry} disabled={!!blocker}>
                  Ask about adopting {listing.petName}
                </button>
                {blocker && <p className="mt-2 text-sm text-ink-700">{blocker}</p>}
              </>
            )}
            <div className="mt-3">
              <SaveToggle saved={saved} onToggle={toggle} label={listing.petName} variant="button" />
            </div>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <DemoBadge />
            <span className="chip">{LISTER_LABEL[listing.listerType]}</span>
          </div>
          <h1 className="heading-playful mt-3 text-5xl md:text-6xl">
            hi, I&apos;m {listing.petName}
            <span className="dot">.</span>
          </h1>
          <p className="mt-2 text-lg font-bold text-ink-700">
            {listing.breed} · {listing.gender === 'female' ? 'Female' : 'Male'} · {formatAge(listing.ageMonths)} · {listing.district}
          </p>
          <p className="mt-5 text-lg">{listing.story}</p>

          <dl className="mt-8 grid gap-5 sm:grid-cols-2">
            <Fact label="Health" value={listing.healthStatus} />
            <Fact
              label="Vaccinations"
              value={{ 'up-to-date': 'Up to date', partial: 'Partially vaccinated', none: 'Not vaccinated', unknown: 'Unknown' }[listing.vaccinationStatus]}
            />
            <Fact label="Neutered / spayed" value={listing.isNeutered ? 'Yes' : 'Not yet'} />
            <Fact label="Why they need a home" value={listing.reasonForRehoming} />
          </dl>

          <section aria-labelledby="personality" className="mt-8">
            <h2 id="personality" className="text-2xl">
              Personality
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {listing.temperament.map((t) => (
                <li key={t} className="chip !px-4 !py-1.5 !text-sm">
                  {t}
                </li>
              ))}
            </ul>
            <ul className="mt-4 grid gap-2 sm:grid-cols-3">
              <Compat label="Cats" value={listing.goodWithCats} />
              <Compat label="Dogs" value={listing.goodWithDogs} />
              <Compat label="Children" value={listing.goodWithChildren} />
            </ul>
          </section>

          {listing.adoptionConditions.length > 0 && (
            <section aria-labelledby="conditions" className="mt-8 rounded-[var(--radius-blob)] bg-butter-200/70 p-6">
              <h2 id="conditions" className="text-2xl">
                Adoption conditions
              </h2>
              <ul className="mt-2 list-disc pl-5">
                {listing.adoptionConditions.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-ink-800">Adoption on PawStay is free. Never pay to adopt through this platform.</p>
            </section>
          )}
          <p className="mt-6 text-sm text-ink-700">
            Listed by {listing.listerName} · {formatDateTime(listing.createdAt)}
          </p>
        </div>
      </div>

      <Dialog open={inquiryOpen} onClose={() => setInquiryOpen(false)} title={`Ask about ${listing.petName}`} description="Tell the lister a little about yourself and your home.">
        <InquiryForm listing={listing} onDone={() => setInquiryOpen(false)} />
      </Dialog>

      <ConfirmDialog
        open={confirm === 'adopted'}
        onClose={() => setConfirm(null)}
        onConfirm={() => changeStatus('adopted')}
        title={`Mark ${listing.petName} as adopted?`}
        confirmLabel="Yes, adopted!"
      >
        The listing becomes read-only and stops accepting inquiries. It stays visible as a happy ending.
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === 'remove'}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          const res = removeListing(listing.id);
          toast(res.ok ? 'Listing removed' : res.error, res.ok ? 'info' : 'error');
          if (res.ok) navigate(paths.accountSection('listings'));
        }}
        title="Remove this listing?"
        confirmLabel="Remove listing"
        destructive
      >
        {listing.petName}&apos;s listing will be deleted from PawStay. This cannot be undone.
      </ConfirmDialog>
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border-2 border-blush-200 p-4">
      <dt className="text-sm font-extrabold tracking-wide text-ink-700 uppercase">{label}</dt>
      <dd className="mt-1">{value}</dd>
    </div>
  );
}
