import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { MapPin, Search, Siren } from 'lucide-react';
import { CLINICS } from '@/data/clinics';
import { JEDDAH_DISTRICTS } from '@/data/helpers';
import { paths } from '@/app/paths';
import { ChipCheckbox, SelectField, Segmented } from '@/components/ui/fields';
import { DemoBadge, EmptyState, SaveToggle } from '@/components/ui/misc';
import { RatingPaws } from '@/components/ui/Rating';
import { CatInBox, DemoMap } from '@/components/illustrations/scenes';
import { useSave } from '@/features/account/useSave';
import { averagesOnly, useRatings } from '@/features/reviews/useRatings';
import type { RatingSummary } from '@/features/reviews/logic';
import { DEFAULT_CLINIC_FILTERS, filterClinics, isClinicOpen, type ClinicFilters } from '@/features/veterinary/logic';
import { VET_SERVICES } from '@/utils/format';
import { Trans, useI18n } from '@/i18n';
import type { VeterinaryClinic } from '@/types/models';

export function VetsPage() {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState<ClinicFilters>(() => ({
    ...DEFAULT_CLINIC_FILTERS,
    openNow: params.get('openNow') === '1',
    emergencyOnly: params.get('emergency') === '1',
  }));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [now] = useState(() => new Date());
  const ratings = useRatings('clinic', CLINICS.map((c) => c.id));
  const results = useMemo(() => filterClinics(CLINICS, filters, now, averagesOnly(ratings)), [filters, now, ratings]);

  const set = <K extends keyof ClinicFilters>(k: K, v: ClinicFilters[K]) => setFilters((f) => ({ ...f, [k]: v }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="heading-playful text-5xl">
            {t('vets.title')}
            <span className="dot">{t('common.dot')}</span>
          </h1>
          <p className="mt-2 max-w-2xl text-lg text-ink-700">{t('vets.intro')}</p>
        </div>
        <DemoBadge />
      </header>

      <div role="note" className="mt-6 flex items-start gap-3 rounded-3xl bg-coral-300/40 p-4">
        <Siren className="mt-0.5 shrink-0 text-danger-700" aria-hidden />
        <p className="text-sm">
          <Trans k="vets.emergencyNote" />
        </p>
      </div>

      <div className="mt-6 grid gap-4 rounded-3xl bg-mint-200/60 p-4 md:grid-cols-[1.5fr_1fr_1fr]">
        <label className="relative self-end">
          <span className="sr-only">{t('vets.searchLabel')}</span>
          <Search size={18} aria-hidden className="absolute top-1/2 start-3 -translate-y-1/2 text-ink-500" />
          <input type="search" className="field !ps-10" placeholder={t('vets.searchPlaceholder')} value={filters.query} onChange={(e) => set('query', e.target.value)} />
        </label>
        <SelectField label={t('vets.district')} value={filters.districts[0] ?? ''} onChange={(e) => set('districts', e.target.value ? [e.target.value] : [])}>
          <option value="">{t('vets.allDistricts')}</option>
          {JEDDAH_DISTRICTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </SelectField>
        <SelectField label={t('vets.rating')} value={filters.minRating} onChange={(e) => set('minRating', Number(e.target.value))}>
          <option value={0}>{t('vets.anyRating')}</option>
          <option value={4}>{t('vets.minPaws', { value: 4 })}</option>
          <option value={4.5}>{t('vets.minPaws', { value: 4.5 })}</option>
        </SelectField>
        <div className="flex flex-wrap items-center gap-3 md:col-span-3">
          <Segmented
            label={t('vets.patient')}
            hideLabel
            value={filters.species}
            options={[
              { value: 'cat', label: t('common.speciesPlural.cat') },
              { value: 'dog', label: t('common.speciesPlural.dog') },
              { value: 'exotic', label: t('vets.exotic') },
              { value: 'all', label: t('common.all') },
            ]}
            onChange={(v) => set('species', v)}
          />
          <ChipCheckbox checked={filters.openNow} onChange={(v) => set('openNow', v)}>
            {t('vets.openNow')}
          </ChipCheckbox>
          <ChipCheckbox checked={filters.emergencyOnly} onChange={(v) => set('emergencyOnly', v)}>
            {t('vets.emergencyCare')}
          </ChipCheckbox>
        </div>
        <fieldset className="md:col-span-3">
          <legend className="mb-2 text-sm font-bold">{t('vets.servicesNeeded')}</legend>
          <div className="flex flex-wrap gap-2">
            {VET_SERVICES.map((s) => (
              <ChipCheckbox key={s} checked={filters.services.includes(s)} onChange={(c) => set('services', c ? [...filters.services, s] : filters.services.filter((x) => x !== s))}>
                {t(`common.vetService.${s}`)}
              </ChipCheckbox>
            ))}
          </div>
        </fieldset>
      </div>

      <p className="mt-6 font-bold" aria-live="polite">
        {t('vets.count', { count: results.length })}
      </p>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_420px]">
        {results.length === 0 ? (
          <EmptyState
            art={<CatInBox coat="snow" mood="sleepy" />}
            title={t('vets.emptyTitle')}
            action={
              <button type="button" className="btn btn-primary" onClick={() => setFilters(DEFAULT_CLINIC_FILTERS)}>
                {t('common.clearFilters')}
              </button>
            }
          >
            {t('vets.emptyBody')}
          </EmptyState>
        ) : (
          <ul className="divide-y-2 divide-blush-100 rounded-[2rem] border-2 border-ink-900 bg-cream">
            {results.map((c) => (
              <ClinicRow key={c.id} clinic={c} rating={ratings[c.id]!} open={isClinicOpen(c, now)} active={activeId === c.id} onFocusPin={() => setActiveId(c.id)} />
            ))}
          </ul>
        )}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <DemoMap
            className="aspect-[5/4]"
            activeId={activeId}
            onPinClick={(id) => {
              setActiveId(id);
              document.getElementById(`clinic-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            pins={results.map((c) => ({ id: c.id, label: c.name, x: c.location.mapPosition.x, y: c.location.mapPosition.y, tone: c.emergency.available ? 'coral' : 'mint' }))}
          />
          <p className="mt-2 text-xs text-ink-700">{t('vets.mapHint')}</p>
        </div>
      </div>
    </div>
  );
}

function ClinicRow({ clinic, rating, open, active, onFocusPin }: { clinic: VeterinaryClinic; rating: RatingSummary; open: boolean; active: boolean; onFocusPin: () => void }) {
  const { t } = useI18n();
  const { saved, toggle } = useSave('clinic', clinic.id, clinic.name);
  return (
    <li id={`clinic-${clinic.id}`} className={`relative grid gap-3 p-5 transition first:rounded-t-[1.9rem] last:rounded-b-[1.9rem] sm:grid-cols-[1fr_auto] ${active ? 'bg-butter-200/60' : 'hover:bg-blush-50'}`} onMouseEnter={onFocusPin}>
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 ${open ? 'bg-mint-200 text-mint-700' : 'bg-blush-100 text-ink-700'}`}>
            <span className={`size-2 rounded-full ${open ? 'bg-mint-700' : 'bg-ink-500'}`} aria-hidden /> {clinic.emergency.is24Hours ? t('vets.open247') : open ? t('vets.openNow') : t('vets.closedNow')}
          </span>
          {clinic.emergency.available && (
            <span className="inline-flex items-center gap-1 rounded-full bg-coral-300/60 px-2.5 py-0.5 text-ink-900">
              <Siren size={13} aria-hidden /> {t('vets.emergency')}
            </span>
          )}
          {clinic.acceptedSpecies.length === 1 && clinic.acceptedSpecies[0] === 'cat' && <span className="chip">{t('vets.catsOnly')}</span>}
        </div>
        <h2 className="mt-2 text-2xl">
          <Link to={paths.vet(clinic.id)} onFocus={onFocusPin} className="after:absolute after:inset-0 after:content-[''] hover:text-coral-700 focus-visible:outline-none">
            {clinic.name}
          </Link>
        </h2>
        <p className="flex items-center gap-1 text-sm text-ink-700">
          <MapPin size={14} aria-hidden /> {clinic.location.district}
        </p>
        <p dir="auto" className="mt-2 text-ink-800">{clinic.description}</p>
        <p className="mt-2 text-sm text-ink-700">{clinic.services.slice(0, 5).map((s) => t(`common.vetService.${s}`)).join(t('common.listSeparator'))}</p>
      </div>
      <div className="relative z-10 flex flex-row items-start justify-between gap-3 sm:flex-col sm:items-end">
        <SaveToggle saved={saved} onToggle={toggle} label={clinic.name} />
        <div className="text-end">
          <RatingPaws value={rating.average} count={rating.count} />
          <p className="mt-1 text-xs text-ink-700">
            {t('vets.demoGoogle', { rating: clinic.demoGoogle.rating.toFixed(1), count: clinic.demoGoogle.reviewCount })}
          </p>
        </div>
      </div>
    </li>
  );
}
