import { Link } from 'react-router';
import type { AdoptionListing } from '@/types/models';
import { paths } from '@/app/paths';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { SaveToggle } from '@/components/ui/misc';
import { useSave } from '@/features/account/useSave';
import { formatAge, temperamentLabel } from '@/utils/format';
import { useI18n } from '@/i18n';

const BACKDROPS = ['bg-blush-100', 'bg-mint-200', 'bg-butter-200', 'bg-lilac-200'];

/** Polaroid-style adoption card - varied tilt and colour so the grid feels like a community board. */
export function ListingCard({ listing, index }: { listing: AdoptionListing; index: number }) {
  const { t } = useI18n();
  const { saved, toggle } = useSave('listing', listing.id, listing.petName);
  const tilt = ['-rotate-1', 'rotate-1', 'rotate-0', '-rotate-[0.5deg]'][index % 4];
  return (
    <article className={`group relative rounded-[1.75rem] bg-cream p-3 pb-5 shadow-[var(--shadow-soft)] transition hover:rotate-0 hover:shadow-[var(--shadow-sticker)] ${tilt}`}>
      <div className={`relative rounded-[1.25rem] ${BACKDROPS[index % BACKDROPS.length]} px-6 pt-4`}>
        <PetIllustration avatar={listing.avatar} label={t('adopt.card.art', { name: listing.petName })} className={`mx-auto w-40 ${listing.status === 'adopted' ? 'opacity-70' : ''}`} />
        <div className="absolute top-3 end-3 z-10">
          <SaveToggle saved={saved} onToggle={toggle} label={listing.petName} />
        </div>
        {listing.status !== 'available' && (
          <span className={`absolute top-3 start-3 rounded-full px-3 py-1 text-xs font-extrabold uppercase ${listing.status === 'adopted' ? 'bg-mint-700 text-cream' : 'bg-ink-900 text-cream'}`}>
            {listing.status === 'adopted' ? t('adopt.card.adopted') : t('adopt.card.pending')}
          </span>
        )}
      </div>
      <div className="px-2 pt-4">
        <h2 className="text-2xl">
          <Link to={paths.adoptionListing(listing.id)} className="after:absolute after:inset-0 after:content-[''] group-hover:text-coral-700 focus-visible:outline-none">
            {listing.petName}
          </Link>
        </h2>
        <p className="text-sm font-bold text-ink-700">
          {t(`common.species.${listing.species}`)} · {t(`common.gender.${listing.gender}`)} · {formatAge(listing.ageMonths)} · {listing.district}
        </p>
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={t('adopt.card.temperament')}>
          {listing.temperament.slice(0, 3).map((tag) => (
            <li key={tag} className="chip !text-xs">
              {temperamentLabel(tag)}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-ink-700">{t('adopt.card.listedBy', { lister: t(`common.lister.${listing.listerType}`).toLowerCase() })}</p>
      </div>
    </article>
  );
}
