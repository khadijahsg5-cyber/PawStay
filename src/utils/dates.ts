import type { ISODate } from '@/types/models';
import { getLanguage, INTL_LOCALE, type Language } from '@/i18n/core';

/**
 * Date helpers that work on plain "YYYY-MM-DD" strings.
 *
 * We deliberately avoid time-of-day here: a boarding stay is counted in
 * nights, so treating dates as UTC calendar days avoids daylight-saving and
 * timezone off-by-one bugs.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidISODate(value: string): value is ISODate {
  if (!ISO_DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

function toUTC(value: ISODate): number {
  return Date.parse(`${value}T00:00:00Z`);
}

export function toISODate(date: Date): ISODate {
  // Local calendar date of the user's device.
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayISO(now: Date = new Date()): ISODate {
  return toISODate(now);
}

export function addDays(value: ISODate, days: number): ISODate {
  return new Date(toUTC(value) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Number of nights between check-in and check-out (negative if reversed). */
export function nightsBetween(checkIn: ISODate, checkOut: ISODate): number {
  return Math.round((toUTC(checkOut) - toUTC(checkIn)) / DAY_MS);
}

/** Every night of a stay: check-in date up to (not including) check-out. */
export function eachNight(checkIn: ISODate, checkOut: ISODate): ISODate[] {
  const n = nightsBetween(checkIn, checkOut);
  return Array.from({ length: Math.max(0, n) }, (_, i) => addDays(checkIn, i));
}

/** True when two half-open ranges [aStart, aEnd) and [bStart, bEnd) overlap. */
export function rangesOverlap(aStart: ISODate, aEnd: ISODate, bStart: ISODate, bEnd: ISODate): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Human-readable date in the current language. Arabic keeps the Gregorian
 * calendar and 0-9 digits (locale "ar-SA-u-ca-gregory-nu-latn").
 */
export function formatDate(
  value: ISODate,
  opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
  lang: Language = getLanguage(),
): string {
  if (!isValidISODate(value)) return value;
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], { ...opts, timeZone: 'UTC' }).format(new Date(toUTC(value)));
}

export function formatDateTime(value: string, lang: Language = getLanguage()): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
}
