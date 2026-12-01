import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Scale, SlidersHorizontal, X } from 'lucide-react';
import type { AccommodationType, Species } from '@/types/models';
import { FACILITIES } from '@/data/facilities';
import { Dialog } from '@/components/ui/Dialog';
import { DemoBadge, EmptyState } from '@/components/ui/misc';
import { CatInBox } from '@/components/illustrations/scenes';
import { FacilityFilterPanel } from '@/features/boarding/FacilityFilters';
import { FacilityTicket } from '@/features/boarding/FacilityTicket';
import { CompareTable } from '@/features/boarding/CompareTable';
import { countActiveFilters, DEFAULT_FACILITY_FILTERS, filterFacilities, validateStayDates, type FacilityFilters, type FacilitySort } from '@/features/boarding/logic';
import { averagesOnly, useRatings } from '@/features/reviews/useRatings';
import { addDays, isValidISODate, todayISO } from '@/utils/dates';
import { ACCOMMODATION_LABEL } from '@/utils/format';

const MAX_COMPARE = 3;

/** Read the initial filters from the URL (set by the homepage search). */
function filtersFromParams(params: URLSearchParams): FacilityFilters {
  const species = params.get('species') === 'dog' ? 'dog' : 'cat';
  const district = params.get('district');
  const checkIn = params.get('checkIn') ?? '';
  const checkOut = params.get('checkOut') ?? '';
  const accommodation = params.get('accommodation') as AccommodationType | null;
  return {
    ...DEFAULT_FACILITY_FILTERS,
    species: species as Species,
    districts: district ? [district] : [],
    checkIn: isValidISODate(checkIn) ? checkIn : '',
    checkOut: isValidISODate(checkOut) ? checkOut : '',
    accommodation: accommodation && accommodation in ACCOMMODATION_LABEL ? [accommodation] : [],
    onlyAvailable: !!checkIn && !!checkOut,
  };
}

export function StaysPage() {
  const [params] = useSearchParams();
  const [filters, setFilters] = useState<FacilityFilters>(() => filtersFromParams(params));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const today = todayISO();

  const ratings = useRatings('facility', FACILITIES.map((f) => f.id));
  const results = useMemo(() => filterFacilities(FACILITIES, filters, averagesOnly(ratings)), [filters, ratings]);
  const dateErrors = filters.checkIn || filters.checkOut ? validateStayDates(filters.checkIn, filters.checkOut, today) : {};
  const active = countActiveFilters(filters);
  const comparing = FACILITIES.filter((f) => compareIds.includes(f.id));

  const toggleCompare = (id: string) => setCompareIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : ids.length < MAX_COMPARE ? [...ids, id] : ids));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="heading-playful text-5xl">
            find a stay<span className="dot">.</span>
          </h1>
          <p className="mt-2 text-ink-700">Boarding in Jeddah for {filters.species === 'cat' ? 'cats' : 'dogs'}, compared fairly.</p>
        </div>
        <DemoBadge />
      </header>

      {/* Dates + sort bar */}
      <div className="sticky top-16 z-20 -mx-4 mt-6 border-y-2 border-blush-100 bg-cream/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-3xl sm:border-2">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-bold">
            Check-in
            <input
              type="date"
              min={today}
              value={filters.checkIn}
              onChange={(e) => {
                const checkIn = e.target.value;
                const checkOut = checkIn && (!filters.checkOut || filters.checkOut <= checkIn) ? addDays(checkIn, 3) : filters.checkOut;
                setFilters({ ...filters, checkIn, checkOut });
              }}
              aria-invalid={!!dateErrors.checkIn}
              className="field mt-1 !min-h-10 !py-1"
            />
          </label>
          <label className="text-sm font-bold">
            Check-out
            <input
              type="date"
              min={filters.checkIn || today}
              value={filters.checkOut}
              onChange={(e) => setFilters({ ...filters, checkOut: e.target.value })}
              aria-invalid={!!dateErrors.checkOut}
              className="field mt-1 !min-h-10 !py-1"
            />
          </label>
          <label className="text-sm font-bold">
            Sort by
            <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value as FacilitySort })} className="field mt-1 !min-h-10 !py-1">
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">PawStay rating</option>
            </select>
          </label>
          <button type="button" className="btn btn-ghost !min-h-10 lg:hidden" onClick={() => setDrawerOpen(true)}>
            <SlidersHorizontal size={16} aria-hidden /> Filters{active > 0 && ` (${active})`}
          </button>
          <p className="ml-auto text-sm font-bold" aria-live="polite">
            {results.length} {results.length === 1 ? 'stay' : 'stays'} found
          </p>
        </div>
        {(dateErrors.checkIn || dateErrors.checkOut) && (
          <p role="alert" className="mt-2 text-sm font-semibold text-danger-700">
            {dateErrors.checkIn ?? dateErrors.checkOut}
          </p>
        )}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[280px_1fr]">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-44 max-h-[calc(100dvh-12rem)] overflow-y-auto pr-2">
            <FacilityFilterPanel filters={filters} onChange={setFilters} />
          </div>
        </aside>

        <section aria-label="Results">
          {results.length === 0 ? (
            <EmptyState
              art={<CatInBox coat="ginger" mood="sleepy" />}
              title="no stays match"
              action={
                <button type="button" className="btn btn-primary" onClick={() => setFilters({ ...DEFAULT_FACILITY_FILTERS, species: filters.species })}>
                  Clear all filters
                </button>
              }
            >
              Try fewer filters, other dates or a nearby district.
            </EmptyState>
          ) : (
            <ul className="space-y-5">
              {results.map((f) => (
                <li key={f.id}>
                  <FacilityTicket
                    facility={f}
                    species={filters.species}
                    checkIn={filters.checkIn}
                    checkOut={filters.checkOut}
                    rating={ratings[f.id]!}
                    comparing={compareIds.includes(f.id)}
                    compareDisabled={compareIds.length >= MAX_COMPARE}
                    onCompareToggle={() => toggleCompare(f.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Compare tray */}
      {compareIds.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink-900 bg-cream px-4 py-3 shadow-[0_-10px_30px_-20px_rgb(38_40_54/0.5)]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
            <Scale size={18} aria-hidden />
            <span className="font-bold">Compare:</span>
            {comparing.map((f) => (
              <span key={f.id} className="chip">
                {f.name}
                <button type="button" onClick={() => toggleCompare(f.id)} aria-label={`Remove ${f.name} from comparison`} className="rounded-full hover:text-coral-700">
                  <X size={14} aria-hidden />
                </button>
              </span>
            ))}
            <span className="text-sm text-ink-700">{compareIds.length < 2 ? 'Pick at least 2' : `${compareIds.length}/${MAX_COMPARE}`}</span>
            <button type="button" className="btn btn-ink ml-auto" disabled={compareIds.length < 2} onClick={() => setCompareOpen(true)}>
              Compare side by side
            </button>
          </div>
        </div>
      )}

      <Dialog open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Filters" variant="drawer">
        <FacilityFilterPanel filters={filters} onChange={setFilters} />
        <button type="button" className="btn btn-ink mt-8 w-full" onClick={() => setDrawerOpen(false)}>
          Show {results.length} {results.length === 1 ? 'stay' : 'stays'}
        </button>
      </Dialog>

      <Dialog open={compareOpen} onClose={() => setCompareOpen(false)} title="Compare stays" size="lg" description="Each facility sets its own rules. Check the details before requesting.">
        <CompareTable facilities={comparing} species={filters.species} ratings={ratings} />
      </Dialog>
    </div>
  );
}
