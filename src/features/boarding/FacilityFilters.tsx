import { JEDDAH_DISTRICTS } from '@/data/helpers';
import { ChipCheckbox, Segmented } from '@/components/ui/fields';
import { ACCOMMODATION_TYPES, FEEDING_POLICIES, formatSar, SOCIALIZATION_POLICIES } from '@/utils/format';
import { useI18n } from '@/i18n';
import { DEFAULT_FACILITY_FILTERS, type FacilityFilters } from './logic';

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** All boarding filters. Rendered in a sidebar on desktop and a drawer on mobile. */
export function FacilityFilterPanel({ filters, onChange }: { filters: FacilityFilters; onChange: (f: FacilityFilters) => void }) {
  const { t } = useI18n();
  const set = <K extends keyof FacilityFilters>(k: K, v: FacilityFilters[K]) => onChange({ ...filters, [k]: v });
  const datesSet = !!filters.checkIn && !!filters.checkOut;

  return (
    <div className="space-y-7">
      <Segmented
        label={t('stays.filter.pet')}
        value={filters.species}
        options={[
          { value: 'cat', label: t('common.speciesPlural.cat') },
          { value: 'dog', label: t('common.speciesPlural.dog') },
        ]}
        onChange={(v) => set('species', v)}
      />

      <Group title={t('stays.filter.price')}>
        <label className="block">
          <span className="flex justify-between text-sm">
            <span>{t('stays.filter.upTo')}</span>
            <output className="font-bold">{filters.maxPrice === null ? t('stays.filter.anyPrice') : formatSar(filters.maxPrice)}</output>
          </span>
          <input
            type="range"
            min={40}
            max={200}
            step={5}
            value={filters.maxPrice ?? 200}
            onChange={(e) => set('maxPrice', Number(e.target.value) >= 200 ? null : Number(e.target.value))}
            className="mt-2 w-full accent-[var(--color-coral-700)]"
            aria-label={t('stays.filter.maxPriceLabel')}
          />
        </label>
      </Group>

      <Group title={t('stays.filter.availability')}>
        <ChipCheckbox checked={filters.onlyAvailable} onChange={(v) => set('onlyAvailable', v)}>
          {t('stays.filter.hasSpace')}
        </ChipCheckbox>
        {!datesSet && <p className="mt-2 text-xs text-ink-700">{t('stays.filter.chooseDates')}</p>}
      </Group>

      <Group title={t('stays.filter.rating')}>
        <div className="flex flex-wrap gap-2">
          {[0, 3, 4, 4.5].map((r) => (
            <ChipCheckbox key={r} checked={filters.minRating === r} onChange={() => set('minRating', r)}>
              {r === 0 ? t('stays.filter.ratingAny') : t('stays.filter.ratingMin', { value: r })}
            </ChipCheckbox>
          ))}
        </div>
      </Group>

      <Group title={t('stays.filter.accommodation')}>
        <div className="flex flex-wrap gap-2">
          {ACCOMMODATION_TYPES.map((a) => (
            <ChipCheckbox key={a} checked={filters.accommodation.includes(a)} onChange={() => set('accommodation', toggle(filters.accommodation, a))}>
              {t(`common.accommodation.${a}`)}
            </ChipCheckbox>
          ))}
        </div>
      </Group>

      <Group title={t('stays.filter.feeding')}>
        <div className="flex flex-wrap gap-2">
          {FEEDING_POLICIES.map((p) => (
            <ChipCheckbox key={p} checked={filters.feeding.includes(p)} onChange={() => set('feeding', toggle(filters.feeding, p))}>
              {t(`common.feeding.${p}`)}
            </ChipCheckbox>
          ))}
        </div>
      </Group>

      <Group title={t('stays.filter.socialising')}>
        <div className="flex flex-wrap gap-2">
          {SOCIALIZATION_POLICIES.map((s) => (
            <ChipCheckbox key={s} checked={filters.socialization.includes(s)} onChange={() => set('socialization', toggle(filters.socialization, s))}>
              {t(`common.socialization.${s}`)}
            </ChipCheckbox>
          ))}
        </div>
      </Group>

      <Group title={t('stays.filter.requirements')}>
        <div className="flex flex-wrap gap-2">
          <ChipCheckbox checked={filters.noMeetAndGreet} onChange={(v) => set('noMeetAndGreet', v)}>
            {t('stays.filter.noMeet')}
          </ChipCheckbox>
          <ChipCheckbox checked={filters.noBehavioralAssessment} onChange={(v) => set('noBehavioralAssessment', v)}>
            {t('stays.filter.noAssessment')}
          </ChipCheckbox>
          <ChipCheckbox checked={filters.noVaccinationDocument} onChange={(v) => set('noVaccinationDocument', v)}>
            {t('stays.filter.noVaccinationDoc')}
          </ChipCheckbox>
        </div>
      </Group>

      <Group title={t('stays.filter.district')}>
        <div className="flex flex-wrap gap-2">
          {JEDDAH_DISTRICTS.map((d) => (
            <ChipCheckbox key={d} checked={filters.districts.includes(d)} onChange={() => set('districts', toggle(filters.districts, d))}>
              {d}
            </ChipCheckbox>
          ))}
        </div>
      </Group>

      <button
        type="button"
        className="text-sm font-bold text-coral-700 underline underline-offset-2"
        onClick={() =>
          onChange({ ...DEFAULT_FACILITY_FILTERS, species: filters.species, checkIn: filters.checkIn, checkOut: filters.checkOut, sort: filters.sort })
        }
      >
        {t('common.clearFilters')}
      </button>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 font-display text-lg font-semibold">{title}</legend>
      {children}
    </fieldset>
  );
}
