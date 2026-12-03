import { useState } from 'react';
import { Link } from 'react-router';
import { Heart } from 'lucide-react';
import type { SavedItemType } from '@/types/models';
import { paths } from '@/app/paths';
import { useApp } from '@/context/AppStore';
import { FACILITIES } from '@/data/facilities';
import { CLINICS } from '@/data/clinics';
import { EmptyState } from '@/components/ui/misc';
import { CatInBox, FacilityScene } from '@/components/illustrations/scenes';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { useAuthUI } from '@/features/account/AuthDialog';
import { formatAge, formatSar } from '@/utils/format';
import { useI18n, type TKey } from '@/i18n';

const TABS: Array<{ type: SavedItemType; label: TKey; browse: TKey }> = [
  { type: 'facility', label: 'saved.tabStays', browse: 'saved.browseStays' },
  { type: 'listing', label: 'saved.tabPets', browse: 'saved.browsePets' },
  { type: 'clinic', label: 'saved.tabVets', browse: 'saved.browseVets' },
];

export function SavedPage() {
  const { user, saved, listings, toggleSaved } = useApp();
  const { openAuth } = useAuthUI();
  const { t } = useI18n();
  const [tab, setTab] = useState<SavedItemType>('facility');

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16">
        <EmptyState
          art={<CatInBox coat="ginger" mood="curious" />}
          title={t('saved.signedOutTitle')}
          action={
            <button type="button" className="btn btn-ink" onClick={() => openAuth('signin', t('saved.signInReason'))}>
              {t('common.signIn')}
            </button>
          }
        >
          {t('saved.signedOutBody')}
        </EmptyState>
      </div>
    );
  }

  const mine = saved.filter((s) => s.userId === user.id);
  const count = (t: SavedItemType) => mine.filter((s) => s.itemType === t).length;
  const items = mine.filter((s) => s.itemType === tab).sort((a, b) => b.savedAt.localeCompare(a.savedAt));

  const remove = (itemId: string) => (
    <button type="button" onClick={() => toggleSaved(tab, itemId)} className="relative z-10 grid size-9 place-items-center rounded-full hover:bg-blush-100" aria-label={t('saved.remove')}>
      <Heart size={18} className="fill-coral-500 text-coral-500" aria-hidden />
    </button>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="heading-playful text-5xl">
        {t('saved.title')}
        <span className="dot">{t('common.dot')}</span>
      </h1>
      <div role="tablist" aria-label={t('saved.tabsLabel')} className="mt-6 inline-flex rounded-full bg-blush-100 p-1">
        {TABS.map((item) => (
          <button
            key={item.type}
            role="tab"
            type="button"
            aria-selected={tab === item.type}
            aria-controls="saved-panel"
            onClick={() => setTab(item.type)}
            className={`rounded-full px-5 py-2 font-bold ${tab === item.type ? 'bg-ink-900 text-cream' : 'hover:bg-blush-200'}`}
          >
            {t(item.label)} <span className="text-sm opacity-80">{t('saved.tabCount', { count: count(item.type) })}</span>
          </button>
        ))}
      </div>

      <div id="saved-panel" role="tabpanel" className="mt-8">
        {items.length === 0 ? (
          <EmptyState
            art={<CatInBox coat="smoke" mood="sleepy" />}
            title={t('saved.emptyTitle')}
            action={
              <Link className="btn btn-primary" to={tab === 'facility' ? paths.stays : tab === 'listing' ? paths.adoption : paths.vets}>
                {t(TABS.find((item) => item.type === tab)!.browse)}
              </Link>
            }
          >
            {t('saved.emptyBody')}
          </EmptyState>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {items.map((s) => {
              if (tab === 'facility') {
                const f = FACILITIES.find((x) => x.id === s.itemId);
                if (!f) return null;
                return (
                  <li key={s.id} className="relative flex items-center gap-4 rounded-3xl border-2 border-ink-900 bg-cream p-3">
                    <FacilityScene sceneKey={f.sceneKey} className="h-20 w-28 shrink-0 rounded-2xl" />
                    <div className="flex-1">
                      <Link to={paths.stay(f.id)} className="font-display text-lg font-semibold after:absolute after:inset-0 hover:text-coral-700">
                        {f.name}
                      </Link>
                      <p className="text-sm text-ink-700">
                        {t('saved.pricePerNight', { district: f.location.district, price: formatSar(f.pricePerNightSar) })}
                      </p>
                    </div>
                    {remove(f.id)}
                  </li>
                );
              }
              if (tab === 'listing') {
                const l = listings.find((x) => x.id === s.itemId);
                if (!l) return null;
                return (
                  <li key={s.id} className="relative flex items-center gap-4 rounded-3xl border-2 border-ink-900 bg-cream p-3">
                    <PetIllustration avatar={l.avatar} className="w-20 shrink-0 rounded-2xl bg-blush-100" />
                    <div className="flex-1">
                      <Link to={paths.adoptionListing(l.id)} className="font-display text-lg font-semibold after:absolute after:inset-0 hover:text-coral-700">
                        {l.petName}
                      </Link>
                      <p className="text-sm text-ink-700">
                        {formatAge(l.ageMonths)} · {l.district}
                        {l.status !== 'available' && ` · ${t(`common.listingStatus.${l.status}`)}`}
                      </p>
                    </div>
                    {remove(l.id)}
                  </li>
                );
              }
              const c = CLINICS.find((x) => x.id === s.itemId);
              if (!c) return null;
              return (
                <li key={s.id} className="relative flex items-center gap-4 rounded-3xl border-2 border-ink-900 bg-cream p-4">
                  <div className="flex-1">
                    <Link to={paths.vet(c.id)} className="font-display text-lg font-semibold after:absolute after:inset-0 hover:text-coral-700">
                      {c.name}
                    </Link>
                    <p className="text-sm text-ink-700">
                      {c.location.district} · {c.emergency.available ? t('saved.emergency') : t('saved.noEmergency')}
                    </p>
                  </div>
                  {remove(c.id)}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
