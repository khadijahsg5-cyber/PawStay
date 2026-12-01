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

const AGE_LABEL: Record<AgeGroup, string> = { kitten: 'Under 1 yr', young: '1-3 yrs', adult: '3-8 yrs', senior: '8+ yrs' };

export function AdoptPage() {
  const { listings } = useApp();
  const [filters, setFilters] = useState<ListingFilters>(DEFAULT_LISTING_FILTERS);
  const [drawer, setDrawer] = useState(false);
  const results = useMemo(() => filterListings(listings, filters), [listings, filters]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h1 className="heading-playful text-5xl">
            adopt a friend<span className="dot">.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-lg text-ink-700">
            Cats (and a few dogs) looking for a new home in Jeddah, shared by neighbours, rescuers and partner facilities. Adoption on PawStay is always free.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <DemoBadge />
          <Link to={paths.newListing} className="btn btn-ink">
            <Plus size={18} aria-hidden /> Rehome a pet
          </Link>
        </div>
      </header>

      <div className="mt-8 flex flex-wrap items-end gap-3 rounded-3xl bg-blush-50 p-4">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">Search by name, breed or temperament</span>
          <Search size={18} aria-hidden className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-500" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => setFilters({ ...filters, query: e.target.value })}
            placeholder="Search name, breed, personality..."
            className="field !pl-10"
          />
        </label>
        <Segmented
          label="Species"
          hideLabel
          value={filters.species}
          options={[
            { value: 'all', label: 'All' },
            { value: 'cat', label: 'Cats' },
            { value: 'dog', label: 'Dogs' },
          ]}
          onChange={(v) => setFilters({ ...filters, species: v })}
        />
        <button type="button" className="btn btn-ghost" onClick={() => setDrawer(true)}>
          <SlidersHorizontal size={16} aria-hidden /> More filters
        </button>
        <p className="ml-auto text-sm font-bold" aria-live="polite">
          {results.length} {results.length === 1 ? 'pet' : 'pets'}
        </p>
      </div>

      {results.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            art={<CatInBox coat="calico" mood="curious" />}
            title="nobody here yet"
            action={
              <button type="button" className="btn btn-primary" onClick={() => setFilters(DEFAULT_LISTING_FILTERS)}>
                Clear filters
              </button>
            }
          >
            No pets match these filters. Try widening your search.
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

      <Dialog open={drawer} onClose={() => setDrawer(false)} title="Filter pets" variant="drawer">
        <div className="space-y-6">
          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold">Age</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(AGE_LABEL) as AgeGroup[]).map((a) => (
                <ChipCheckbox
                  key={a}
                  checked={filters.ageGroups.includes(a)}
                  onChange={(c) => setFilters({ ...filters, ageGroups: c ? [...filters.ageGroups, a] : filters.ageGroups.filter((x) => x !== a) })}
                >
                  {AGE_LABEL[a]}
                </ChipCheckbox>
              ))}
            </div>
          </fieldset>
          <Segmented
            label="Gender"
            value={filters.gender}
            options={[
              { value: 'any', label: 'Any' },
              { value: 'female', label: 'Female' },
              { value: 'male', label: 'Male' },
            ]}
            onChange={(v) => setFilters({ ...filters, gender: v })}
          />
          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold">Gets along with</legend>
            <div className="flex flex-wrap gap-2">
              <ChipCheckbox checked={filters.goodWithCats} onChange={(v) => setFilters({ ...filters, goodWithCats: v })}>
                Other cats
              </ChipCheckbox>
              <ChipCheckbox checked={filters.goodWithDogs} onChange={(v) => setFilters({ ...filters, goodWithDogs: v })}>
                Dogs
              </ChipCheckbox>
              <ChipCheckbox checked={filters.goodWithChildren} onChange={(v) => setFilters({ ...filters, goodWithChildren: v })}>
                Children
              </ChipCheckbox>
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold">Health</legend>
            <ChipCheckbox checked={filters.vaccinatedOnly} onChange={(v) => setFilters({ ...filters, vaccinatedOnly: v })}>
              Fully vaccinated
            </ChipCheckbox>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold">District</legend>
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
            Show happy endings (adopted)
          </ChipCheckbox>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setFilters({ ...DEFAULT_LISTING_FILTERS, query: filters.query, species: filters.species })}>
              Clear
            </button>
            <button type="button" className="btn btn-ink flex-1" onClick={() => setDrawer(false)}>
              Show {results.length} {results.length === 1 ? 'pet' : 'pets'}
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
