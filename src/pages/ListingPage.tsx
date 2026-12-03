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
import { formatAge, temperamentLabel } from '@/utils/format';
import { Trans, useI18n } from '@/i18n';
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
  const { t } = useI18n();
  const Icon = value === true ? Check : value === false ? X : HelpCircle;
  return (
    <li className="flex items-center gap-2">
      <span className={`grid size-7 place-items-center rounded-full ${value === true ? 'bg-mint-200 text-mint-700' : value === false ? 'bg-blush-100 text-danger-700' : 'bg-butter-200 text-warning-700'}`}>
        <Icon size={15} aria-hidden />
      </span>
      <span>
        <Trans k="listing.compat" values={{ label, value: value === true ? t('common.yes') : value === false ? t('common.no') : t('common.notSure') }} />
      </span>
    </li>
  );
}

function ListingProfile({ listingId }: { listingId: string }) {
  const { listings, user, inquiries, setListingStatus, removeListing } = useApp();
  const listing = listings.find((l) => l.id === listingId)!;
  const { requireAuth } = useAuthUI();
  const toast = useToast();
  const { t, tm } = useI18n();
  const navigate = useNavigate();
  const { saved, toggle } = useSave('listing', listing.id, listing.petName);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [confirm, setConfirm] = useState<'remove' | 'adopted' | null>(null);

  const isOwner = user?.id === listing.listerId;
  const blocker = inquiryBlocker(listing, user?.id ?? null, inquiries);
  const myInquiry = inquiries.find((i) => i.listingId === listing.id && i.userId === user?.id && i.status === 'sent');

  const changeStatus = (status: ListingStatus) => {
    const res = setListingStatus(listing.id, status);
    toast(
      res.ok
        ? status === 'adopted'
          ? t('listing.toastAdopted', { pet: listing.petName })
          : t('listing.toastStatus', { status: t(`common.listingStatus.${status}`) })
        : tm(res.error),
      res.ok ? 'success' : 'error',
    );
  };

  const startInquiry = () => {
    const open = () => setInquiryOpen(true);
    if (requireAuth(t('listing.signInReason', { pet: listing.petName }), open)) open();
  };

  return (
    <article className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link to={paths.adoption} className="inline-flex items-center gap-1 font-bold text-ink-700 hover:text-coral-700">
        <ArrowLeft size={16} aria-hidden className="rtl:-scale-x-100" /> {t('listing.allPets')}
      </Link>

      {isOwner && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-3xl border-2 border-ink-900 bg-butter-200 p-4">
          <p className="font-bold">{t('listing.yourListing', { status: t(`common.listingStatus.${listing.status}`) })}</p>
          <div className="ms-auto flex flex-wrap gap-2">
            {listing.status !== 'adopted' && (
              <Link to={paths.editListing(listing.id)} className="btn btn-ghost !min-h-10">
                <Pencil size={15} aria-hidden /> {t('common.edit')}
              </Link>
            )}
            {canTransition(listing.status, 'pending') && (
              <button type="button" className="btn btn-ghost !min-h-10" onClick={() => changeStatus('pending')}>
                {t('listing.markPending')}
              </button>
            )}
            {canTransition(listing.status, 'available') && (
              <button type="button" className="btn btn-ghost !min-h-10" onClick={() => changeStatus('available')}>
                {t('listing.markAvailable')}
              </button>
            )}
            {canTransition(listing.status, 'adopted') && (
              <button type="button" className="btn btn-ink !min-h-10" onClick={() => setConfirm('adopted')}>
                <CircleCheck size={15} aria-hidden /> {t('listing.markAdopted')}
              </button>
            )}
            <button type="button" className="btn !min-h-10 text-danger-700 hover:bg-blush-100" onClick={() => setConfirm('remove')}>
              <Trash size={15} aria-hidden /> {t('common.remove')}
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-10 lg:grid-cols-[400px_1fr]">
        <div>
          <div className="relative rounded-[3rem_3rem_3rem_1rem] rtl:rounded-[3rem_3rem_1rem_3rem] bg-blush-100 p-8">
            <PetIllustration avatar={listing.avatar} label={t('adopt.card.art', { name: listing.petName })} animated className="mx-auto w-full max-w-72" />
            {listing.status !== 'available' && (
              <span className={`absolute top-5 start-5 rounded-full px-3 py-1 text-sm font-extrabold uppercase ${listing.status === 'adopted' ? 'bg-mint-700 text-cream' : 'bg-ink-900 text-cream'}`}>
                {listing.status === 'adopted' ? t('adopt.card.adopted') : t('adopt.card.pending')}
              </span>
            )}
          </div>
          <div className="mt-5 rounded-3xl border-2 border-ink-900 p-5">
            {listing.status === 'adopted' ? (
              <p className="font-bold text-mint-700">{t('listing.foundHome', { pet: listing.petName })}</p>
            ) : isOwner ? (
              <p className="text-ink-700">{t('listing.ownerNote')}</p>
            ) : myInquiry ? (
              <p className="font-bold text-mint-700">{t('listing.inquirySent', { date: formatDateTime(myInquiry.createdAt) })}</p>
            ) : (
              <>
                <button type="button" className="btn btn-primary w-full" onClick={startInquiry} disabled={!!blocker}>
                  {t('listing.askAbout', { pet: listing.petName })}
                </button>
                {blocker && <p className="mt-2 text-sm text-ink-700">{tm(blocker)}</p>}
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
            <span className="chip">{t(`common.lister.${listing.listerType}`)}</span>
          </div>
          <h1 className="heading-playful mt-3 text-5xl md:text-6xl">
            {t('listing.hi', { pet: listing.petName })}
            <span className="dot">{t('common.dot')}</span>
          </h1>
          <p className="mt-2 text-lg font-bold text-ink-700">
            {listing.breed} · {t(`common.gender.${listing.gender}`)} · {formatAge(listing.ageMonths)} · {listing.district}
          </p>
          <p dir="auto" className="mt-5 text-lg">{listing.story}</p>

          <dl className="mt-8 grid gap-5 sm:grid-cols-2">
            <Fact label={t('listing.health')} value={listing.healthStatus} />
            <Fact label={t('listing.vaccinations')} value={t(`common.vaccination.${listing.vaccinationStatus}`)} />
            <Fact label={t('listing.neutered')} value={listing.isNeutered ? t('common.yes') : t('listing.notYet')} />
            <Fact label={t('listing.why')} value={listing.reasonForRehoming} />
          </dl>

          <section aria-labelledby="personality" className="mt-8">
            <h2 id="personality" className="text-2xl">
              {t('listing.personality')}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {listing.temperament.map((tag) => (
                <li key={tag} className="chip !px-4 !py-1.5 !text-sm">
                  {temperamentLabel(tag)}
                </li>
              ))}
            </ul>
            <ul className="mt-4 grid gap-2 sm:grid-cols-3">
              <Compat label={t('listing.compatCats')} value={listing.goodWithCats} />
              <Compat label={t('listing.compatDogs')} value={listing.goodWithDogs} />
              <Compat label={t('listing.compatChildren')} value={listing.goodWithChildren} />
            </ul>
          </section>

          {listing.adoptionConditions.length > 0 && (
            <section aria-labelledby="conditions" className="mt-8 rounded-[var(--radius-blob)] bg-butter-200/70 p-6">
              <h2 id="conditions" className="text-2xl">
                {t('listing.conditions')}
              </h2>
              <ul className="mt-2 list-disc ps-5">
                {listing.adoptionConditions.map((c) => (
                  <li key={c} dir="auto">{c}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-ink-800">{t('listing.neverPay')}</p>
            </section>
          )}
          <p className="mt-6 text-sm text-ink-700">
            {t('listing.listedBy', { name: listing.listerName, date: formatDateTime(listing.createdAt) })}
          </p>
        </div>
      </div>

      <Dialog open={inquiryOpen} onClose={() => setInquiryOpen(false)} title={t('listing.askTitle', { pet: listing.petName })} description={t('listing.askDesc')}>
        <InquiryForm listing={listing} onDone={() => setInquiryOpen(false)} />
      </Dialog>

      <ConfirmDialog
        open={confirm === 'adopted'}
        onClose={() => setConfirm(null)}
        onConfirm={() => changeStatus('adopted')}
        title={t('listing.adoptedTitle', { pet: listing.petName })}
        confirmLabel={t('listing.adoptedConfirm')}
      >
        {t('listing.adoptedBody')}
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === 'remove'}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          const res = removeListing(listing.id);
          toast(res.ok ? t('listing.toastRemoved') : tm(res.error), res.ok ? 'info' : 'error');
          if (res.ok) navigate(paths.accountSection('listings'));
        }}
        title={t('listing.removeTitle')}
        confirmLabel={t('listing.removeConfirm')}
        destructive
      >
        {t('listing.removeBody', { pet: listing.petName })}
      </ConfirmDialog>
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border-2 border-blush-200 p-4">
      <dt className="text-sm font-extrabold tracking-wide text-ink-700 uppercase">{label}</dt>
      <dd dir="auto" className="mt-1">{value}</dd>
    </div>
  );
}
