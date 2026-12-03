import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import { paths } from '@/app/paths';
import { useApp } from '@/context/AppStore';
import { JEDDAH_DISTRICTS } from '@/data/helpers';
import { Dialog } from '@/components/ui/Dialog';
import { ChipCheckbox, Segmented } from '@/components/ui/fields';
import { DemoBadge, EmptyState } from '@/components/ui/misc';
import { CatInBox } from '@/components/illustrations/scenes';
import { ListingCard } from '@/features/adoption/ListingCard';
import { DEFAULT_LISTING_FILTERS, filterListings, type AgeGroup, type ListingFilters } from '@/features/adoption/logic';
import { useI18n, type TKey } from '@/i18n';

const AGE_LABEL: Record<AgeGroup, TKey> = { kitten: 'adopt.ageKitten', young: 'adopt.ageYoung', adult: 'adopt.ageAdult', senior: 'adopt.ageSenior' };

export function AdoptPage() {
  const { t } = useI18n();
  const { listings } = useApp();
  const [filters, setFilters] = useState<ListingFilters>(DEFAULT_LISTING_FILTERS);
  const [drawer, setDrawer] = useState(false);
  const results = useMemo(() => filterListings(listings, filters), [listings, filters]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h1 className="heading-playful text-5xl">
            {t('adopt.title')}
            <span className="dot">{t('common.dot')}</span>
          </h1>
          <p className="mt-2 max-w-2xl text-lg text-ink-700">{t('adopt.intro')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <DemoBadge />
          <Link to={paths.newListing} className="btn btn-ink">
            <Plus size={18} aria-hidden /> {t('adopt.rehome')}
          </Link>
        </div>
      </header>

      <div className="mt-8 flex flex-wrap items-end gap-3 rounded-3xl bg-blush-50 p-4">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">{t('adopt.searchLabel')}</span>
          <Search size={18} aria-hidden className="absolute top-1/2 start-3 -translate-y-1/2 text-ink-500" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => setFilters({ ...filters, query: e.target.value })}
            placeholder={t('adopt.searchPlaceholder')}
            className="field !ps-10"
          />
        </label>
        <Segmented
          label={t('adopt.species')}
          hideLabel
          value={filters.species}
          options={[
            { value: 'all', label: t('common.all') },
            { value: 'cat', label: t('common.speciesPlural.cat') },
            { value: 'dog', label: t('common.speciesPlural.dog') },
          ]}
          onChange={(v) => setFilters({ ...filters, species: v })}
        />
        <button type="button" className="btn btn-ghost" onClick={() => setDrawer(true)}>
          <SlidersHorizontal size={16} aria-hidden /> {t('adopt.moreFilters')}
        </button>
        <p className="ms-auto text-sm font-bold" aria-live="polite">
          {t('adopt.count', { count: results.length })}
        </p>
      </div>

      {results.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            art={<CatInBox coat="calico" mood="curious" />}
            title={t('adopt.emptyTitle')}
            action={
              <button type="button" className="btn btn-primary" onClick={() => setFilters(DEFAULT_LISTING_FILTERS)}>
                {t('common.clearFilters')}
              </button>
            }
          >
            {t('adopt.emptyBody')}
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((l, i) => (
            <li key={l.id}>
              <ListingCard listing={l} index={i} />
            </li>
          ))}
        </ul>
      )}

      <Dialog open={drawer} onClose={() => setDrawer(false)} title={t('adopt.filterTitle')} variant="drawer">
        <div className="space-y-6">
          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold">{t('adopt.age')}</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(AGE_LABEL) as AgeGroup[]).map((a) => (
                <ChipCheckbox
                  key={a}
                  checked={filters.ageGroups.includes(a)}
                  onChange={(c) => setFilters({ ...filters, ageGroups: c ? [...filters.ageGroups, a] : filters.ageGroups.filter((x) => x !== a) })}
                >
                  {t(AGE_LABEL[a])}
                </ChipCheckbox>
              ))}
            </div>
          </fieldset>
          <Segmented
            label={t('adopt.gender')}
            value={filters.gender}
            options={[
              { value: 'any', label: t('common.any') },
              { value: 'female', label: t('common.gender.female') },
              { value: 'male', label: t('common.gender.male') },
            ]}
            onChange={(v) => setFilters({ ...filters, gender: v })}
          />
          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold">{t('adopt.getsAlongWith')}</legend>
            <div className="flex flex-wrap gap-2">
              <ChipCheckbox checked={filters.goodWithCats} onChange={(v) => setFilters({ ...filters, goodWithCats: v })}>
                {t('adopt.otherCats')}
              </ChipCheckbox>
              <ChipCheckbox checked={filters.goodWithDogs} onChange={(v) => setFilters({ ...filters, goodWithDogs: v })}>
                {t('adopt.dogs')}
              </ChipCheckbox>
              <ChipCheckbox checked={filters.goodWithChildren} onChange={(v) => setFilters({ ...filters, goodWithChildren: v })}>
                {t('adopt.children')}
              </ChipCheckbox>
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold">{t('adopt.health')}</legend>
            <ChipCheckbox checked={filters.vaccinatedOnly} onChange={(v) => setFilters({ ...filters, vaccinatedOnly: v })}>
              {t('adopt.fullyVaccinated')}
            </ChipCheckbox>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold">{t('adopt.district')}</legend>
            <div className="flex flex-wrap gap-2">
              {JEDDAH_DISTRICTS.map((d) => (
                <ChipCheckbox
                  key={d}
                  checked={filters.districts.includes(d)}
                  onChange={(c) => setFilters({ ...filters, districts: c ? [...filters.districts, d] : filters.districts.filter((x) => x !== d) })}
                >
                  {d}
                </ChipCheckbox>
              ))}
            </div>
          </fieldset>
          <ChipCheckbox checked={filters.showAdopted} onChange={(v) => setFilters({ ...filters, showAdopted: v })}>
            {t('adopt.showAdopted')}
          </ChipCheckbox>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setFilters({ ...DEFAULT_LISTING_FILTERS, query: filters.query, species: filters.species })}>
              {t('common.clear')}
            </button>
            <button type="button" className="btn btn-ink flex-1" onClick={() => setDrawer(false)}>
              {t('adopt.show', { count: results.length })}
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
