import type { OpeningHours, Species, VeterinaryClinic, VetService, Weekday } from '@/types/models';
import { WEEKDAYS } from '@/utils/format';

/* ==========================================================================
 * BF-03 Veterinary Clinic Discovery - pure business logic
 * ========================================================================== */

/** Jeddah uses Arabia Standard Time (UTC+3) all year - no daylight saving. */
const RIYADH_OFFSET_MINUTES = 3 * 60;

/** Day-of-week and minutes-since-midnight in Jeddah for a given instant. */
export function riyadhClock(now: Date): { day: Weekday; minutes: number } {
  const shifted = new Date(now.getTime() + RIYADH_OFFSET_MINUTES * 60_000);
  return { day: WEEKDAYS[shifted.getUTCDay()]!, minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes() };
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h! * 60 + m!;
}

/**
 * BR-V-05: is the place open at `now` (Jeddah time)?
 * Handles 24h ("00:00"-"24:00") and overnight slots ("18:00"-"06:00"),
 * where the early-morning part belongs to the previous day's slot.
 */
export function isOpenAt(hours: OpeningHours, now: Date): boolean {
  const { day, minutes } = riyadhClock(now);
  const today = hours[day];
  if (today) {
    const open = toMinutes(today.open);
    const close = toMinutes(today.close);
    if (close > open ? minutes >= open && minutes < close : minutes >= open) return true;
  }
  const prevDay = WEEKDAYS[(WEEKDAYS.indexOf(day) + 6) % 7]!;
  const yesterday = hours[prevDay];
  if (yesterday) {
    const open = toMinutes(yesterday.open);
    const close = toMinutes(yesterday.close);
    if (close <= open && minutes < close) return true;
  }
  return false;
}

export function isClinicOpen(clinic: VeterinaryClinic, now: Date): boolean {
  return clinic.emergency.is24Hours || isOpenAt(clinic.openingHours, now);
}

export interface ClinicFilters {
  query: string;
  districts: string[];
  services: VetService[];
  species: Species | 'exotic' | 'all';
  emergencyOnly: boolean;
  openNow: boolean;
  minRating: number;
}

export const DEFAULT_CLINIC_FILTERS: ClinicFilters = {
  query: '',
  districts: [],
  services: [],
  species: 'cat',
  emergencyOnly: false,
  openNow: false,
  minRating: 0,
};

/** `ratings` maps clinic id -> PawStay average (BR-V-04). Demo Google ratings are never used for filtering. */
export function filterClinics(clinics: VeterinaryClinic[], f: ClinicFilters, now: Date, ratings: Record<string, number> = {}): VeterinaryClinic[] {
  const q = f.query.trim().toLowerCase();
  return clinics
    .filter((c) => {
      if (f.species !== 'all' && !c.acceptedSpecies.includes(f.species)) return false;
      if (f.districts.length && !f.districts.includes(c.location.district)) return false;
      if (f.services.length && !f.services.every((s) => c.services.includes(s))) return false;
      if (f.emergencyOnly && !c.emergency.available) return false;
      if (f.openNow && !isClinicOpen(c, now)) return false;
      if (f.minRating > 0 && (ratings[c.id] ?? 0) < f.minRating) return false;
      if (q && !`${c.name} ${c.location.district} ${c.description}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => Number(isClinicOpen(b, now)) - Number(isClinicOpen(a, now)) || (ratings[b.id] ?? 0) - (ratings[a.id] ?? 0));
}
