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
import { ACCOMMODATION_TYPES } from '@/utils/format';
import { useI18n } from '@/i18n';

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
    accommodation: accommodation && ACCOMMODATION_TYPES.includes(accommodation) ? [accommodation] : [],
    onlyAvailable: !!checkIn && !!checkOut,
  };
}

export function StaysPage() {
  const { t, tm } = useI18n();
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
            {t('stays.title')}
            <span className="dot">{t('common.dot')}</span>
          </h1>
          <p className="mt-2 text-ink-700">{filters.species === 'cat' ? t('stays.subtitleCat') : t('stays.subtitleDog')}</p>
        </div>
        <DemoBadge />
      </header>

      {/* Dates + sort bar */}
      <div className="sticky top-16 z-20 -mx-4 mt-6 border-y-2 border-blush-100 bg-cream/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-3xl sm:border-2">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-bold">
            {t('stays.checkIn')}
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
            {t('stays.checkOut')}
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
            {t('stays.sortBy')}
            <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value as FacilitySort })} className="field mt-1 !min-h-10 !py-1">
              <option value="recommended">{t('stays.sortRecommended')}</option>
              <option value="price-asc">{t('stays.sortPriceAsc')}</option>
              <option value="price-desc">{t('stays.sortPriceDesc')}</option>
              <option value="rating">{t('stays.sortRating')}</option>
            </select>
          </label>
          <button type="button" className="btn btn-ghost !min-h-10 lg:hidden" onClick={() => setDrawerOpen(true)}>
            <SlidersHorizontal size={16} aria-hidden /> {active > 0 ? t('stays.filtersCount', { count: active }) : t('stays.filters')}
          </button>
          <p className="ms-auto text-sm font-bold" aria-live="polite">
            {t('stays.found', { count: results.length })}
          </p>
        </div>
        {(dateErrors.checkIn || dateErrors.checkOut) && (
          <p role="alert" className="mt-2 text-sm font-semibold text-danger-700">
            {tm((dateErrors.checkIn ?? dateErrors.checkOut)!)}
          </p>
        )}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[280px_1fr]">
        <aside aria-label={t('stays.filters')} className="hidden lg:block">
          <div className="sticky top-44 max-h-[calc(100dvh-12rem)] overflow-y-auto pe-2">
            <FacilityFilterPanel filters={filters} onChange={setFilters} />
          </div>
        </aside>

        <section aria-label={t('stays.results')}>
          {results.length === 0 ? (
            <EmptyState
              art={<CatInBox coat="ginger" mood="sleepy" />}
              title={t('stays.emptyTitle')}
              action={
                <button type="button" className="btn btn-primary" onClick={() => setFilters({ ...DEFAULT_FACILITY_FILTERS, species: filters.species })}>
                  {t('stays.clearAll')}
                </button>
              }
            >
              {t('stays.emptyBody')}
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
            <span className="font-bold">{t('stays.compare')}</span>
            {comparing.map((f) => (
              <span key={f.id} className="chip">
                {f.name}
                <button type="button" onClick={() => toggleCompare(f.id)} aria-label={t('stays.removeCompare', { name: f.name })} className="rounded-full hover:text-coral-700">
                  <X size={14} aria-hidden />
                </button>
              </span>
            ))}
            <span className="text-sm text-ink-700">{compareIds.length < 2 ? t('stays.pickTwo') : t('stays.compareCount', { count: compareIds.length, max: MAX_COMPARE })}</span>
            <button type="button" className="btn btn-ink ms-auto" disabled={compareIds.length < 2} onClick={() => setCompareOpen(true)}>
              {t('stays.compareSideBySide')}
            </button>
          </div>
        </div>
      )}

      <Dialog open={drawerOpen} onClose={() => setDrawerOpen(false)} title={t('stays.filters')} variant="drawer">
        <FacilityFilterPanel filters={filters} onChange={setFilters} />
        <button type="button" className="btn btn-ink mt-8 w-full" onClick={() => setDrawerOpen(false)}>
          {t('stays.show', { count: results.length })}
        </button>
      </Dialog>

      <Dialog open={compareOpen} onClose={() => setCompareOpen(false)} title={t('stays.compareTitle')} size="lg" description={t('stays.compareDesc')}>
        <CompareTable facilities={comparing} species={filters.species} ratings={ratings} />
      </Dialog>
    </div>
  );
}
