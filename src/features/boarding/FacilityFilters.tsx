import type { AccommodationType, FeedingPolicy, SocializationPolicy } from '@/types/models';
import { JEDDAH_DISTRICTS } from '@/data/helpers';
import { ChipCheckbox, Segmented } from '@/components/ui/fields';
import { ACCOMMODATION_LABEL, FEEDING_LABEL, SOCIALIZATION_LABEL } from '@/utils/format';
import { DEFAULT_FACILITY_FILTERS, type FacilityFilters } from './logic';

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** All boarding filters. Rendered in a sidebar on desktop and a drawer on mobile. */
export function FacilityFilterPanel({ filters, onChange }: { filters: FacilityFilters; onChange: (f: FacilityFilters) => void }) {
  const set = <K extends keyof FacilityFilters>(k: K, v: FacilityFilters[K]) => onChange({ ...filters, [k]: v });
  const datesSet = !!filters.checkIn && !!filters.checkOut;

  return (
    <div className="space-y-7">
      <Segmented
        label="Pet"
        value={filters.species}
        options={[
          { value: 'cat', label: 'Cats' },
          { value: 'dog', label: 'Dogs' },
        ]}
        onChange={(v) => set('species', v)}
      />

      <Group title="Price per night">
        <label className="block">
          <span className="flex justify-between text-sm">
            <span>Up to</span>
            <output className="font-bold">{filters.maxPrice === null ? 'any price' : `${filters.maxPrice} SAR`}</output>
          </span>
          <input
            type="range"
            min={40}
            max={200}
            step={5}
            value={filters.maxPrice ?? 200}
            onChange={(e) => set('maxPrice', Number(e.target.value) >= 200 ? null : Number(e.target.value))}
            className="mt-2 w-full accent-[var(--color-coral-700)]"
            aria-label="Maximum price per night in SAR"
          />
        </label>
      </Group>

      <Group title="Availability">
        <ChipCheckbox checked={filters.onlyAvailable} onChange={(v) => set('onlyAvailable', v)}>
          Has space for my dates
        </ChipCheckbox>
        {!datesSet && <p className="mt-2 text-xs text-ink-700">Choose dates above to use this filter.</p>}
      </Group>

      <Group title="PawStay rating">
        <div className="flex flex-wrap gap-2">
          {[0, 3, 4, 4.5].map((r) => (
            <ChipCheckbox key={r} checked={filters.minRating === r} onChange={() => set('minRating', r)}>
              {r === 0 ? 'Any' : `${r}+`}
            </ChipCheckbox>
          ))}
        </div>
      </Group>

      <Group title="Accommodation">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(ACCOMMODATION_LABEL) as AccommodationType[]).map((a) => (
            <ChipCheckbox key={a} checked={filters.accommodation.includes(a)} onChange={() => set('accommodation', toggle(filters.accommodation, a))}>
              {ACCOMMODATION_LABEL[a]}
            </ChipCheckbox>
          ))}
        </div>
      </Group>

      <Group title="Feeding">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(FEEDING_LABEL) as FeedingPolicy[]).map((p) => (
            <ChipCheckbox key={p} checked={filters.feeding.includes(p)} onChange={() => set('feeding', toggle(filters.feeding, p))}>
              {FEEDING_LABEL[p]}
            </ChipCheckbox>
          ))}
        </div>
      </Group>

      <Group title="Socialising">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(SOCIALIZATION_LABEL) as SocializationPolicy[]).map((s) => (
            <ChipCheckbox key={s} checked={filters.socialization.includes(s)} onChange={() => set('socialization', toggle(filters.socialization, s))}>
              {SOCIALIZATION_LABEL[s]}
            </ChipCheckbox>
          ))}
        </div>
      </Group>

      <Group title="Requirements">
        <div className="flex flex-wrap gap-2">
          <ChipCheckbox checked={filters.noMeetAndGreet} onChange={(v) => set('noMeetAndGreet', v)}>
            No meet-and-greet
          </ChipCheckbox>
          <ChipCheckbox checked={filters.noBehavioralAssessment} onChange={(v) => set('noBehavioralAssessment', v)}>
            No behavior assessment
          </ChipCheckbox>
          <ChipCheckbox checked={filters.noVaccinationDocument} onChange={(v) => set('noVaccinationDocument', v)}>
            No vaccination document
          </ChipCheckbox>
        </div>
      </Group>

      <Group title="District">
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
        Clear filters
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
