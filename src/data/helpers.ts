import type { ISODate, OpeningHours } from '@/types/models';
import { addDays, todayISO } from '@/utils/dates';

/** Build an OpeningHours object: same hours every day, with optional closed days. */
export function everyDay(open: string, close: string, closed: Array<keyof OpeningHours> = []): OpeningHours {
  const slot = { open, close };
  const hours: OpeningHours = { sun: slot, mon: slot, tue: slot, wed: slot, thu: slot, fri: slot, sat: slot };
  closed.forEach((day) => (hours[day] = null));
  return hours;
}

/**
 * Fake occupancy relative to today so the availability filter always has
 * something to show, whenever the demo is run.
 *   bookings: [startOffsetDays, nights, spacesBooked]
 */
export function occupancy(bookings: Array<[number, number, number]>, today: ISODate = todayISO()): Record<ISODate, number> {
  const result: Record<ISODate, number> = {};
  for (const [start, nights, spaces] of bookings) {
    for (let i = 0; i < nights; i++) {
      const day = addDays(today, start + i);
      result[day] = (result[day] ?? 0) + spaces;
    }
  }
  return result;
}

export const SEED_CREATED = '2026-09-01T08:00:00.000Z';

/** Jeddah districts used across the demo data and filters. */
export const JEDDAH_DISTRICTS = [
  'Al Andalus',
  'Al Basateen',
  'Al Hamra',
  'Al Khalidiyah',
  'Al Marwah',
  'Al Naeem',
  'Al Rawdah',
  'Al Safa',
  'Al Salamah',
  'Al Shati',
  'Al Zahra',
  'Obhur Al Janubiyah',
] as const;
