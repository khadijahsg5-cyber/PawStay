import type { AccommodationType, FeedingPolicy, SocializationPolicy, VetService, Weekday } from '@/types/models';
import { getLanguage, INTL_LOCALE, translate, type Language } from '@/i18n/core';

/**
 * Enum values in a stable display order. Their labels live in the
 * translation files under "common" (e.g. common.accommodation.private-room).
 */

export const ACCOMMODATION_TYPES: AccommodationType[] = ['private-enclosure', 'private-room', 'free-roam', 'supervised-group-play', 'individual-care'];
export const FEEDING_POLICIES: FeedingPolicy[] = ['facility-provided', 'owner-brings-food', 'special-diet-available'];
export const SOCIALIZATION_POLICIES: SocializationPolicy[] = ['solo-only', 'optional-group', 'group-by-default'];
export const VET_SERVICES: VetService[] = [
  'general-checkup',
  'vaccination',
  'dental',
  'surgery',
  'grooming',
  'microchipping',
  'laboratory',
  'x-ray',
  'ultrasound',
  'dermatology',
  'hospitalization',
];

export const WEEKDAYS: Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/** Fixed temperament vocabulary. Values are stored in English; labels are translated. */
export const TEMPERAMENTS = {
  Calm: 'calm',
  Playful: 'playful',
  Affectionate: 'affectionate',
  'Shy at first': 'shyAtFirst',
  Independent: 'independent',
  Curious: 'curious',
  Chatty: 'chatty',
  'Lap cat': 'lapCat',
  Energetic: 'energetic',
  Gentle: 'gentle',
} as const;
export type Temperament = keyof typeof TEMPERAMENTS;

/** Label for a temperament tag: translated when it is one of ours, shown as written otherwise. */
export function temperamentLabel(value: string, lang: Language = getLanguage()): string {
  const slug = (TEMPERAMENTS as Record<string, (typeof TEMPERAMENTS)[Temperament]>)[value];
  return slug ? translate(`common.temperament.${slug}`, undefined, lang) : value;
}

export function formatNumber(n: number, lang: Language = getLanguage()): string {
  return new Intl.NumberFormat(INTL_LOCALE[lang], { maximumFractionDigits: 1 }).format(n);
}

/** "350 SAR" / "350 ر.س" */
export function formatSar(amount: number, lang: Language = getLanguage()): string {
  const value = new Intl.NumberFormat(INTL_LOCALE[lang], { maximumFractionDigits: 0 }).format(amount);
  return translate('common.currency', { amount: value }, lang);
}

/** "8 months", "2 yrs", "1 yr 3 mo" / "8 أشهر", "سنتان", "سنة و3 أشهر" */
export function formatAge(months: number, lang: Language = getLanguage()): string {
  if (months < 12) return translate('common.age.months', { count: months }, lang);
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const yearsText = translate('common.age.years', { count: years }, lang);
  if (rest === 0) return yearsText;
  return translate('common.age.yearsAndMonths', { years: yearsText, months: translate('common.age.monthsShort', { count: rest }, lang) }, lang);
}

/** Localised list: "a, b and c" / "أ وب وج". */
export function formatList(items: string[], lang: Language = getLanguage()): string {
  return new Intl.ListFormat(INTL_LOCALE[lang], { style: 'long', type: 'conjunction' }).format(items);
}
