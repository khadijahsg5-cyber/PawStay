import type {
  AccommodationType,
  FeedingPolicy,
  ListerType,
  SocializationPolicy,
  Species,
  VetService,
  Weekday,
} from '@/types/models';

/** Human-readable labels for enum values, kept in one place for consistency. */

export const SPECIES_LABEL: Record<Species, string> = { cat: 'Cat', dog: 'Dog' };

export const ACCOMMODATION_LABEL: Record<AccommodationType, string> = {
  'private-enclosure': 'Private enclosure',
  'private-room': 'Private room',
  'free-roam': 'Free-roam boarding',
  'supervised-group-play': 'Supervised group play',
  'individual-care': 'Individual care',
};

export const ACCOMMODATION_HINT: Record<AccommodationType, string> = {
  'private-enclosure': 'A multi-level condo just for your pet, inside a shared room.',
  'private-room': 'A closed room with a window, for one pet or siblings.',
  'free-roam': 'Pets share a cat-proofed space and wander freely.',
  'supervised-group-play': 'Daily play sessions with other guests, always supervised.',
  'individual-care': 'One-to-one attention for shy, senior or special-needs pets.',
};

export const FEEDING_LABEL: Record<FeedingPolicy, string> = {
  'facility-provided': 'Food provided',
  'owner-brings-food': 'Bring your own food',
  'special-diet-available': 'Special diets available',
};

export const SOCIALIZATION_LABEL: Record<SocializationPolicy, string> = {
  'solo-only': 'Solo stays only',
  'optional-group': 'Group time optional',
  'group-by-default': 'Social by default',
};

export const LISTER_LABEL: Record<ListerType, string> = {
  individual: 'Community member',
  'rescue-organization': 'Rescue group',
  facility: 'Partner facility',
};

export const VET_SERVICE_LABEL: Record<VetService, string> = {
  'general-checkup': 'General check-up',
  vaccination: 'Vaccinations',
  dental: 'Dental care',
  surgery: 'Surgery',
  grooming: 'Grooming',
  microchipping: 'Microchipping',
  laboratory: 'Laboratory tests',
  'x-ray': 'X-ray',
  ultrasound: 'Ultrasound',
  dermatology: 'Dermatology',
  hospitalization: 'Hospitalization',
};

export const WEEKDAYS: Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const WEEKDAY_LABEL: Record<Weekday, string> = {
  sun: 'Sunday',
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
};

export function formatSar(amount: number): string {
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount)} SAR`;
}

export function formatAge(months: number): string {
  if (months < 12) return `${months} month${months === 1 ? '' : 's'}`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0 ? `${years} yr${years === 1 ? '' : 's'}` : `${years} yr${years === 1 ? '' : 's'} ${rest} mo`;
}

export function plural(n: number, word: string, pluralWord = `${word}s`): string {
  return `${n} ${n === 1 ? word : pluralWord}`;
}
