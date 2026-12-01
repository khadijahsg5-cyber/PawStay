import { useState, type FormEvent } from 'react';
import { Link, NavLink, Navigate, useParams } from 'react-router';
import { Pencil, Plus, Trash } from 'lucide-react';
import type { Pet, Reservation } from '@/types/models';
import { paths, type AccountSection } from '@/app/paths';
import { useApp } from '@/context/AppStore';
import { useToast } from '@/context/ToastContext';
import { FACILITIES } from '@/data/facilities';
import { CLINICS } from '@/data/clinics';
import { JEDDAH_DISTRICTS } from '@/data/helpers';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { SelectField, TextField } from '@/components/ui/fields';
import { EmptyState } from '@/components/ui/misc';
import { RatingPaws } from '@/components/ui/Rating';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { CatInBox } from '@/components/illustrations/scenes';
import { useAuthUI } from '@/features/account/AuthDialog';
import { PetForm } from '@/features/account/PetForm';
import { canCancel, RESERVATION_STATUS_LABEL } from '@/features/boarding/logic';
import { ReviewForm } from '@/features/reviews/ReviewSection';
import type { Review } from '@/types/models';
import { formatDate, formatDateTime } from '@/utils/dates';
import { ACCOMMODATION_LABEL, formatAge, formatSar } from '@/utils/format';

const SECTIONS: Array<{ id: AccountSection; label: string }> = [
  { id: 'profile', label: 'Profile' },
  { id: 'pets', label: 'My pets' },
  { id: 'reservations', label: 'Stay requests' },
  { id: 'listings', label: 'Listings & inquiries' },
  { id: 'reviews', label: 'My reviews' },
];

export function AccountPage() {
  const { section } = useParams();
  const { user } = useApp();
  const { openAuth } = useAuthUI();

  if (!section) return <Navigate to={paths.accountSection('profile')} replace />;
  if (!SECTIONS.some((s) => s.id === section)) return <Navigate to={paths.accountSection('profile')} replace />;

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16">
        <EmptyState
          art={<CatInBox coat="tuxedo" />}
          title="your account"
          action={
            <button type="button" className="btn btn-ink" onClick={() => openAuth('signin')}>
              Sign in
            </button>
          }
        >
          Sign in to manage your pets, stay requests, listings and reviews.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="heading-playful text-5xl">
        hi {user.fullName.split(' ')[0]!.toLowerCase()}
        <span className="dot">.</span>
      </h1>
      <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr]">
        <nav aria-label="Account sections">
          <ul className="flex gap-2 overflow-x-auto md:flex-col">
            {SECTIONS.map((s) => (
              <li key={s.id} className="shrink-0">
                <NavLink
                  to={paths.accountSection(s.id)}
                  className={({ isActive }) => `block rounded-2xl px-4 py-2.5 font-bold ${isActive ? 'bg-ink-900 text-cream' : 'hover:bg-blush-100'}`}
                >
                  {s.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          {section === 'profile' && <ProfileSection />}
          {section === 'pets' && <PetsSection />}
          {section === 'reservations' && <ReservationsSection />}
          {section === 'listings' && <ListingsSection />}
          {section === 'reviews' && <ReviewsSection />}
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ children, action }: { children: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-3xl">{children}</h2>
      {action}
    </div>
  );
}

// ---------------------------------------------------------------------------

function ProfileSection() {
  const { user, updateProfile, signOut } = useApp();
  const toast = useToast();
  const [fullName, setFullName] = useState(user!.fullName);
  const [phone, setPhone] = useState(user!.phone ?? '');
  const [district, setDistrict] = useState(user!.district ?? '');
  const [errors, setErrors] = useState<{ fullName?: string; phone?: string }>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (fullName.trim().length < 2) errs.fullName = 'Tell us your name.';
    if (phone && !/^\+?[\d\s]{8,16}$/.test(phone.trim())) errs.phone = 'Use digits only, e.g. +966 5X XXX XXXX.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    updateProfile({ fullName: fullName.trim(), phone: phone.trim() || undefined, district: district || undefined });
    toast('Profile saved');
  };

  return (
    <section>
      <SectionTitle>Profile</SectionTitle>
      <form noValidate onSubmit={submit} className="max-w-lg space-y-4">
        <TextField label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.fullName} />
        <TextField label="Email" value={user!.email} disabled hint={user!.authProvider === 'google-demo' ? 'Signed in with Google (demo).' : 'Email cannot be changed in the prototype.'} />
        <TextField label="Phone" optional type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone} />
        <SelectField label="Home district" optional value={district} onChange={(e) => setDistrict(e.target.value)}>
          <option value="">Not set</option>
          {JEDDAH_DISTRICTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </SelectField>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" className="btn btn-ink">
            Save profile
          </button>
          <button type="button" className="btn btn-ghost" onClick={signOut}>
            Sign out
          </button>
        </div>
      </form>
      <p className="mt-8 max-w-lg rounded-2xl bg-blush-50 p-4 text-sm text-ink-700">
        Prototype notice: your profile lives only in this browser&apos;s LocalStorage. No passwords are stored. Use &ldquo;Reset demo data&rdquo; in the footer to remove everything.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------

function PetsSection() {
  const { myPets, deletePet } = useApp();
  const toast = useToast();
  const [editing, setEditing] = useState<Pet | 'new' | null>(null);
  const [removing, setRemoving] = useState<Pet | null>(null);

  return (
    <section>
      <SectionTitle
        action={
          <button type="button" className="btn btn-ink" onClick={() => setEditing('new')}>
            <Plus size={16} aria-hidden /> Add a pet
          </button>
        }
      >
        My pets
      </SectionTitle>
      {myPets.length === 0 ? (
        <EmptyState art={<CatInBox coat="ginger" mood="playful" />} title="no pets yet">
          Add your cat or dog once, then reuse the profile for every stay request.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {myPets.map((p) => (
            <li key={p.id} className="flex gap-4 rounded-3xl border-2 border-ink-900 bg-cream p-4">
              <PetIllustration avatar={p.avatar} label={`${p.name}'s avatar`} animated className="w-24 shrink-0 rounded-2xl bg-blush-100" />
              <div className="flex-1">
                <h3 className="text-xl">{p.name}</h3>
                <p className="text-sm text-ink-700">
                  {p.species === 'cat' ? 'Cat' : 'Dog'} · {p.breed || 'Mixed'} · {formatAge(p.ageMonths)}
                </p>
                <p className="mt-1 text-sm">
                  {p.vaccinationsUpToDate ? 'Vaccinated' : 'Vaccinations not up to date'} · {p.isNeutered ? 'Neutered' : 'Not neutered'}
                </p>
                {p.vaccinationDocument && <p className="text-xs font-bold text-mint-700">Record: {p.vaccinationDocument.fileName}</p>}
                <div className="mt-3 flex gap-2">
                  <button type="button" className="btn btn-ghost !min-h-9 !px-3 text-sm" onClick={() => setEditing(p)}>
                    <Pencil size={14} aria-hidden /> Edit
                  </button>
                  <button type="button" className="btn !min-h-9 !px-3 text-sm text-danger-700 hover:bg-blush-100" onClick={() => setRemoving(p)}>
                    <Trash size={14} aria-hidden /> Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add a pet' : `Edit ${editing?.name ?? ''}`} size="lg">
        {editing !== null && <PetForm pet={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />}
      </Dialog>
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return;
          const res = deletePet(removing.id);
          toast(res.ok ? `${removing.name} removed` : res.error, res.ok ? 'info' : 'error');
        }}
        title={`Remove ${removing?.name ?? 'this pet'}?`}
        confirmLabel="Remove pet"
        destructive
      >
        Their profile will be deleted. Past stay requests keep their details.
      </ConfirmDialog>
    </section>
  );
}

// ---------------------------------------------------------------------------

function ReservationsSection() {
  const { myReservations, pets, cancelReservation, simulateFacilityResponse } = useApp();
  const toast = useToast();
  const [cancelling, setCancelling] = useState<Reservation | null>(null);
  const sorted = [...myReservations].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const tone: Record<Reservation['status'], string> = {
    requested: 'bg-butter-200 text-warning-700',
    confirmed: 'bg-mint-200 text-mint-700',
    declined: 'bg-blush-100 text-danger-700',
    cancelled: 'bg-blush-100 text-ink-700',
  };

  return (
    <section>
      <SectionTitle>Stay requests</SectionTitle>
      {sorted.length === 0 ? (
        <EmptyState
          art={<CatInBox coat="cream" mood="grumpy" />}
          title="no stays planned"
          action={
            <Link to={paths.stays} className="btn btn-primary">
              Find a stay
            </Link>
          }
        >
          When you send a stay request it will appear here with its status.
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {sorted.map((r) => {
            const f = FACILITIES.find((x) => x.id === r.facilityId);
            const pet = pets.find((p) => p.id === r.petId);
            return (
              <li key={r.id} className="rounded-[var(--radius-ticket)] border-2 border-ink-900 bg-cream p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${tone[r.status]}`}>{RESERVATION_STATUS_LABEL[r.status]}</span>
                    <h3 className="mt-2 text-xl">
                      {f ? (
                        <Link to={paths.stay(f.id)} className="hover:text-coral-700">
                          {f.name}
                        </Link>
                      ) : (
                        'Facility'
                      )}
                    </h3>
                    <p className="text-sm text-ink-700">
                      {pet?.name ?? 'Pet'} · {formatDate(r.checkIn)} → {formatDate(r.checkOut)} · {ACCOMMODATION_LABEL[r.accommodationType]}
                    </p>
                    <p className="text-sm text-ink-700">
                      Estimated {formatSar(r.estimatedTotalSar)} · ref {r.id.toUpperCase()} · sent {formatDateTime(r.createdAt)}
                    </p>
                  </div>
                  {canCancel(r) && (
                    <button type="button" className="btn btn-ghost !min-h-9 text-sm" onClick={() => setCancelling(r)}>
                      Cancel request
                    </button>
                  )}
                </div>
                {r.status === 'requested' && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-ink-500 p-3 text-sm">
                    <span className="font-bold">Demo only:</span> simulate the facility&apos;s reply
                    <button
                      type="button"
                      className="rounded-full bg-mint-200 px-3 py-1 font-bold text-mint-700 hover:bg-mint-400"
                      onClick={() => {
                        simulateFacilityResponse(r.id, 'confirmed');
                        toast('Simulated: facility confirmed the stay');
                      }}
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      className="rounded-full bg-blush-100 px-3 py-1 font-bold text-danger-700 hover:bg-blush-200"
                      onClick={() => {
                        simulateFacilityResponse(r.id, 'declined');
                        toast('Simulated: facility declined the request', 'info');
                      }}
                    >
                      Decline
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmDialog
        open={cancelling !== null}
        onClose={() => setCancelling(null)}
        onConfirm={() => {
          if (!cancelling) return;
          const res = cancelReservation(cancelling.id);
          toast(res.ok ? 'Request cancelled' : res.error, res.ok ? 'info' : 'error');
        }}
        title="Cancel this stay request?"
        confirmLabel="Cancel request"
        destructive
      >
        {(() => {
          const f = FACILITIES.find((x) => x.id === cancelling?.facilityId);
          return f ? `${f.name}'s terms: ${f.policy.cancellationNotes} PawStay does not process refunds; any charges are between you and the facility.` : '';
        })()}
      </ConfirmDialog>
    </section>
  );
}

// ---------------------------------------------------------------------------

function ListingsSection() {
  const { user, listings, inquiries, withdrawInquiry } = useApp();
  const toast = useToast();
  const mine = listings.filter((l) => l.listerId === user!.id);
  const myInquiries = inquiries.filter((i) => i.userId === user!.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <section className="space-y-12">
      <div>
        <SectionTitle
          action={
            <Link to={paths.newListing} className="btn btn-ink">
              <Plus size={16} aria-hidden /> New listing
            </Link>
          }
        >
          My adoption listings
        </SectionTitle>
        {mine.length === 0 ? (
          <EmptyState art={<CatInBox coat="calico" mood="content" />} title="no listings">
            Need to rehome a pet? Create a free listing and talk to adopters on your terms.
          </EmptyState>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {mine.map((l) => {
              const received = inquiries.filter((i) => i.listingId === l.id && i.status === 'sent').length;
              return (
                <li key={l.id} className="flex gap-4 rounded-3xl border-2 border-ink-900 bg-cream p-4">
                  <PetIllustration avatar={l.avatar} className="w-20 shrink-0 rounded-2xl bg-blush-100" />
                  <div>
                    <Link to={paths.adoptionListing(l.id)} className="font-display text-xl font-semibold hover:text-coral-700">
                      {l.petName}
                    </Link>
                    <p className="text-sm text-ink-700">
                      Status: <strong>{l.status}</strong> · {received} {received === 1 ? 'inquiry' : 'inquiries'}
                    </p>
                    <div className="mt-2 flex gap-2 text-sm">
                      <Link to={paths.adoptionListing(l.id)} className="font-bold text-coral-700 underline">
                        Manage
                      </Link>
                      {l.status !== 'adopted' && (
                        <Link to={paths.editListing(l.id)} className="font-bold text-coral-700 underline">
                          Edit
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div>
        <SectionTitle>Inquiries I&apos;ve sent</SectionTitle>
        {myInquiries.length === 0 ? (
          <p className="text-ink-700">
            You haven&apos;t contacted any listers yet.{' '}
            <Link to={paths.adoption} className="font-bold text-coral-700 underline">
              Browse pets
            </Link>
          </p>
        ) : (
          <ul className="space-y-3">
            {myInquiries.map((i) => {
              const l = listings.find((x) => x.id === i.listingId);
              return (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-blush-50 p-4">
                  <div>
                    <p className="font-bold">
                      About {l ? <Link to={paths.adoptionListing(l.id)} className="underline">{l.petName}</Link> : 'a removed listing'} ·{' '}
                      <span className={i.status === 'sent' ? 'text-mint-700' : 'text-ink-700'}>{i.status === 'sent' ? 'Sent' : 'Withdrawn'}</span>
                    </p>
                    <p className="line-clamp-1 text-sm text-ink-700">&ldquo;{i.message}&rdquo;</p>
                  </div>
                  {i.status === 'sent' && (
                    <button
                      type="button"
                      className="btn btn-ghost !min-h-9 text-sm"
                      onClick={() => {
                        withdrawInquiry(i.id);
                        toast('Inquiry withdrawn', 'info');
                      }}
                    >
                      Withdraw
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------

function ReviewsSection() {
  const { user, reviews, deleteReview } = useApp();
  const toast = useToast();
  const [editing, setEditing] = useState<Review | null>(null);
  const [deleting, setDeleting] = useState<Review | null>(null);
  const mine = reviews.filter((r) => r.userId === user!.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const placeName = (r: Review) =>
    r.targetType === 'facility' ? (FACILITIES.find((f) => f.id === r.targetId)?.name ?? 'Facility') : (CLINICS.find((c) => c.id === r.targetId)?.name ?? 'Clinic');
  const placeLink = (r: Review) => (r.targetType === 'facility' ? paths.stay(r.targetId) : paths.vet(r.targetId));

  return (
    <section>
      <SectionTitle>My reviews</SectionTitle>
      {mine.length === 0 ? (
        <EmptyState art={<CatInBox coat="midnight" mood="curious" />} title="no reviews yet">
          Share your experience on any boarding facility or vet clinic page.
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {mine.map((r) => (
            <li key={r.id} className="rounded-3xl border-2 border-ink-900 bg-cream p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link to={placeLink(r)} className="text-sm font-bold text-coral-700 underline">
                    {placeName(r)}
                  </Link>
                  <h3 className="mt-1 text-xl">{r.title}</h3>
                  <RatingPaws value={r.rating} className="mt-1" />
                </div>
                <div className="flex gap-2">
                  <button type="button" className="btn btn-ghost !min-h-9 !px-3 text-sm" onClick={() => setEditing(r)}>
                    <Pencil size={14} aria-hidden /> Edit
                  </button>
                  <button type="button" className="btn !min-h-9 !px-3 text-sm text-danger-700 hover:bg-blush-100" onClick={() => setDeleting(r)}>
                    <Trash size={14} aria-hidden /> Delete
                  </button>
                </div>
              </div>
              <p className="mt-2 text-ink-800">{r.body}</p>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={editing !== null} onClose={() => setEditing(null)} title="Edit your review">
        {editing && <ReviewForm existing={editing} targetType={editing.targetType} targetId={editing.targetId} onDone={() => setEditing(null)} />}
      </Dialog>
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          const res = deleteReview(deleting.id);
          toast(res.ok ? 'Review deleted' : res.error, res.ok ? 'info' : 'error');
        }}
        title="Delete this review?"
        confirmLabel="Delete review"
        destructive
      >
        This permanently removes your review of {deleting ? placeName(deleting) : ''}.
      </ConfirmDialog>
    </section>
  );
}
