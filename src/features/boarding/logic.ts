import type {
  AccommodationType,
  BoardingFacility,
  FeedingPolicy,
  ISODate,
  Pet,
  Reservation,
  SimulatedDocument,
  SocializationPolicy,
  Species,
} from '@/types/models';
import { eachNight, isValidISODate, nightsBetween, rangesOverlap } from '@/utils/dates';
import { formatAge } from '@/utils/format';

/* ==========================================================================
 * BF-01 Pet Boarding - pure business logic
 * Every rule references its ID from docs/business-rules.md.
 * ========================================================================== */

// ---------------------------------------------------------------------------
// Filtering
// ---------------------------------------------------------------------------

export type FacilitySort = 'recommended' | 'price-asc' | 'price-desc' | 'rating';

export interface FacilityFilters {
  districts: string[];
  species: Species;
  checkIn: ISODate | '';
  checkOut: ISODate | '';
  maxPrice: number | null;
  minRating: number;
  onlyAvailable: boolean;
  accommodation: AccommodationType[];
  feeding: FeedingPolicy[];
  socialization: SocializationPolicy[];
  /** Requirement-based filters: hide facilities that demand these. */
  noVaccinationDocument: boolean;
  noMeetAndGreet: boolean;
  noBehavioralAssessment: boolean;
  sort: FacilitySort;
}

/** BR-B-01: cats are the default species. */
export const DEFAULT_FACILITY_FILTERS: FacilityFilters = {
  districts: [],
  species: 'cat',
  checkIn: '',
  checkOut: '',
  maxPrice: null,
  minRating: 0,
  onlyAvailable: false,
  accommodation: [],
  feeding: [],
  socialization: [],
  noVaccinationDocument: false,
  noMeetAndGreet: false,
  noBehavioralAssessment: false,
  sort: 'recommended',
};

export function priceFor(facility: BoardingFacility, species: Species): number {
  return species === 'dog' ? (facility.dogPricePerNightSar ?? facility.pricePerNightSar) : facility.pricePerNightSar;
}

/** Fewest free spaces across all nights of the stay (BR-B-10). */
export function freeSpacesForStay(facility: BoardingFacility, checkIn: ISODate, checkOut: ISODate): number {
  const nights = eachNight(checkIn, checkOut);
  if (nights.length === 0) return facility.capacity;
  return Math.min(...nights.map((night) => facility.capacity - (facility.bookedSpaces[night] ?? 0)));
}

export function hasValidRange(checkIn: string, checkOut: string): boolean {
  return isValidISODate(checkIn) && isValidISODate(checkOut) && nightsBetween(checkIn, checkOut) > 0;
}

/**
 * Apply filters and sorting.
 * `ratings` maps facility id -> average PawStay rating (0 when unrated).
 */
export function filterFacilities(
  facilities: BoardingFacility[],
  filters: FacilityFilters,
  ratings: Record<string, number> = {},
): BoardingFacility[] {
  const datesSet = hasValidRange(filters.checkIn, filters.checkOut);

  const result = facilities.filter((f) => {
    if (!f.acceptedSpecies.includes(filters.species)) return false; // BR-B-01
    if (filters.districts.length && !filters.districts.includes(f.location.district)) return false;
    if (filters.maxPrice !== null && priceFor(f, filters.species) > filters.maxPrice) return false;
    if (filters.minRating > 0 && (ratings[f.id] ?? 0) < filters.minRating) return false;
    if (filters.accommodation.length && !filters.accommodation.some((a) => f.accommodationTypes.includes(a))) return false;
    if (filters.feeding.length && !filters.feeding.some((p) => f.feedingPolicies.includes(p))) return false;
    if (filters.socialization.length && !filters.socialization.includes(f.socialization)) return false;
    if (filters.noVaccinationDocument && f.policy.vaccinationDocumentRequired) return false;
    if (filters.noMeetAndGreet && f.policy.preBoardingMeetingRequired) return false;
    if (filters.noBehavioralAssessment && f.policy.behavioralAssessmentRequired) return false;
    if (filters.onlyAvailable && datesSet && freeSpacesForStay(f, filters.checkIn as ISODate, filters.checkOut as ISODate) < 1) return false;
    return true;
  });

  const byPrice = (a: BoardingFacility, b: BoardingFacility) => priceFor(a, filters.species) - priceFor(b, filters.species);
  switch (filters.sort) {
    case 'price-asc':
      return result.sort(byPrice);
    case 'price-desc':
      return result.sort((a, b) => byPrice(b, a));
    case 'rating':
      return result.sort((a, b) => (ratings[b.id] ?? 0) - (ratings[a.id] ?? 0));
    case 'recommended':
    default:
      // Available first (when dates are set), then by rating.
      return result.sort((a, b) => {
        if (datesSet) {
          const availA = freeSpacesForStay(a, filters.checkIn as ISODate, filters.checkOut as ISODate) > 0 ? 1 : 0;
          const availB = freeSpacesForStay(b, filters.checkIn as ISODate, filters.checkOut as ISODate) > 0 ? 1 : 0;
          if (availA !== availB) return availB - availA;
        }
        return (ratings[b.id] ?? 0) - (ratings[a.id] ?? 0);
      });
  }
}

export function countActiveFilters(filters: FacilityFilters): number {
  return (
    filters.districts.length +
    (filters.maxPrice !== null ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.onlyAvailable ? 1 : 0) +
    filters.accommodation.length +
    filters.feeding.length +
    filters.socialization.length +
    (filters.noVaccinationDocument ? 1 : 0) +
    (filters.noMeetAndGreet ? 1 : 0) +
    (filters.noBehavioralAssessment ? 1 : 0)
  );
}

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

export interface DateErrors {
  checkIn?: string;
  checkOut?: string;
}

/** BR-B-02 and BR-B-03. */
export function validateStayDates(
  checkIn: string,
  checkOut: string,
  today: ISODate,
  limits?: { minimumNights: number; maximumNights: number },
): DateErrors {
  const errors: DateErrors = {};
  if (!checkIn) errors.checkIn = 'Choose a check-in date.';
  else if (!isValidISODate(checkIn)) errors.checkIn = 'Check-in date is not valid.';
  else if (checkIn < today) errors.checkIn = 'Check-in cannot be in the past.';

  if (!checkOut) errors.checkOut = 'Choose a check-out date.';
  else if (!isValidISODate(checkOut)) errors.checkOut = 'Check-out date is not valid.';

  if (!errors.checkIn && !errors.checkOut) {
    const nights = nightsBetween(checkIn, checkOut);
    if (nights <= 0) errors.checkOut = 'Check-out must be after check-in.';
    else if (limits && nights < limits.minimumNights)
      errors.checkOut = `This facility needs a stay of at least ${limits.minimumNights} nights.`;
    else if (limits && nights > limits.maximumNights)
      errors.checkOut = `This facility accepts stays of up to ${limits.maximumNights} nights.`;
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Eligibility & requirements
// ---------------------------------------------------------------------------

export interface EligibilityIssue {
  rule: string;
  message: string;
}

/**
 * Hard blockers that make a pet ineligible for a facility (cannot be fixed
 * by ticking a box): species, age, neutering, and overlapping bookings.
 */
export function checkPetEligibility(
  facility: BoardingFacility,
  pet: Pet,
  stay?: { checkIn: ISODate; checkOut: ISODate; existing: Reservation[] },
): EligibilityIssue[] {
  const issues: EligibilityIssue[] = [];
  if (!facility.acceptedSpecies.includes(pet.species)) {
    issues.push({ rule: 'BR-B-04', message: `${facility.name} does not accept ${pet.species}s.` });
  }
  if (pet.ageMonths < facility.policy.minimumAgeMonths) {
    issues.push({
      rule: 'BR-B-05',
      message: `${pet.name} is ${formatAge(pet.ageMonths)} old; this facility accepts pets from ${formatAge(facility.policy.minimumAgeMonths)}.`,
    });
  }
  if (facility.policy.neuteringRequired && !pet.isNeutered) {
    issues.push({ rule: 'BR-B-06', message: `${facility.name} only accepts neutered or spayed pets.` });
  }
  if (facility.policy.medicationPolicy === 'not-accepted' && pet.medicalNotes?.trim()) {
    issues.push({
      rule: 'BR-B-06a',
      message: `${pet.name} has medical notes, and ${facility.name} cannot give medication. Contact them first if your pet needs medicine.`,
    });
  }
  if (stay) {
    const clash = stay.existing.find(
      (r) =>
        r.petId === pet.id &&
        (r.status === 'requested' || r.status === 'confirmed') &&
        rangesOverlap(r.checkIn, r.checkOut, stay.checkIn, stay.checkOut),
    );
    if (clash) issues.push({ rule: 'BR-B-15', message: `${pet.name} already has a stay request that overlaps these dates.` });
  }
  return issues;
}

export interface Requirement {
  key: string;
  title: string;
  description: string;
  rule: string;
}

/** Facility-specific requirements the owner must acknowledge (BR-B-07, BR-B-09). */
export function requirementsFor(facility: BoardingFacility): Requirement[] {
  const p = facility.policy;
  const list: Requirement[] = [];
  if (p.vaccinationRequired) {
    list.push({
      key: 'vaccinations',
      title: 'Vaccinations up to date',
      description: `Required vaccines: ${p.requiredVaccines.join(', ')}.`,
      rule: 'BR-B-07',
    });
  }
  if (p.healthRequirements.length) {
    list.push({ key: 'health', title: 'Health requirements', description: p.healthRequirements.join(' · '), rule: 'BR-B-07' });
  }
  if (p.behavioralAssessmentRequired) {
    list.push({
      key: 'assessment',
      title: 'Behavioral assessment',
      description: 'The facility will assess your pet\'s temperament before or at check-in and may decline the stay.',
      rule: 'BR-B-09',
    });
  }
  if (p.preBoardingMeetingRequired) {
    list.push({
      key: 'meet-and-greet',
      title: 'Meet-and-greet visit',
      description: 'You will need to visit with your pet before the stay. The facility will contact you to arrange it.',
      rule: 'BR-B-09',
    });
  }
  list.push({ key: 'cancellation', title: 'Cancellation terms', description: p.cancellationNotes, rule: 'BR-B-14' });
  return list;
}

// ---------------------------------------------------------------------------
// Reservation request
// ---------------------------------------------------------------------------

export interface ReservationDraft {
  checkIn: string;
  checkOut: string;
  petId: string;
  accommodationType: AccommodationType | '';
  feedingPolicy: FeedingPolicy | '';
  acknowledged: string[];
  vaccinationDocument?: SimulatedDocument;
  notes: string;
}

export type ReservationErrors = Partial<Record<keyof ReservationDraft | 'eligibility' | 'availability', string>>;

export function validateReservation(params: {
  draft: ReservationDraft;
  facility: BoardingFacility;
  pet: Pet | undefined;
  existing: Reservation[];
  today: ISODate;
}): ReservationErrors {
  const { draft, facility, pet, existing, today } = params;
  const errors: ReservationErrors = {};

  const dateErrors = validateStayDates(draft.checkIn, draft.checkOut, today, facility.policy);
  Object.assign(errors, dateErrors);

  if (!pet) errors.petId = 'Choose which pet is staying.';
  if (!draft.accommodationType) errors.accommodationType = 'Choose an accommodation type.';
  else if (!facility.accommodationTypes.includes(draft.accommodationType)) errors.accommodationType = 'This facility does not offer that accommodation.'; // BR-B-11
  if (!draft.feedingPolicy) errors.feedingPolicy = 'Choose a feeding option.';
  else if (!facility.feedingPolicies.includes(draft.feedingPolicy)) errors.feedingPolicy = 'This facility does not offer that feeding option.';

  if (pet) {
    const stay = !dateErrors.checkIn && !dateErrors.checkOut ? { checkIn: draft.checkIn, checkOut: draft.checkOut, existing } : undefined;
    const issues = checkPetEligibility(facility, pet, stay);
    if (issues.length) errors.eligibility = issues.map((i) => i.message).join(' ');
  }

  if (!dateErrors.checkIn && !dateErrors.checkOut && freeSpacesForStay(facility, draft.checkIn, draft.checkOut) < 1) {
    errors.availability = 'The facility is fully booked on at least one of these nights. Try different dates.'; // BR-B-10
  }

  const missing = requirementsFor(facility).filter((r) => !draft.acknowledged.includes(r.key));
  if (missing.length) errors.acknowledged = `Please confirm: ${missing.map((m) => m.title.toLowerCase()).join(', ')}.`;

  if (facility.policy.vaccinationRequired && pet && !pet.vaccinationsUpToDate) {
    // BR-B-07: the pet profile contradicts the facility requirement.
    const msg = `${pet.name}'s profile says vaccinations are not up to date, and ${facility.name} requires them.`;
    errors.eligibility = errors.eligibility ? `${errors.eligibility} ${msg}` : msg;
  }

  if (facility.policy.vaccinationDocumentRequired && !draft.vaccinationDocument && !pet?.vaccinationDocument) {
    errors.vaccinationDocument = 'This facility needs a copy of the vaccination record.'; // BR-B-08
  }
  return errors;
}

/** BR-B-13 */
export function estimateTotal(facility: BoardingFacility, species: Species, checkIn: string, checkOut: string): number {
  if (!hasValidRange(checkIn, checkOut)) return 0;
  return nightsBetween(checkIn, checkOut) * priceFor(facility, species);
}

export function buildReservation(params: {
  id: string;
  now: string;
  userId: string;
  facility: BoardingFacility;
  pet: Pet;
  draft: ReservationDraft;
}): Reservation {
  const { id, now, userId, facility, pet, draft } = params;
  return {
    id,
    userId,
    facilityId: facility.id,
    petId: pet.id,
    checkIn: draft.checkIn,
    checkOut: draft.checkOut,
    accommodationType: draft.accommodationType as AccommodationType,
    feedingPolicy: draft.feedingPolicy as FeedingPolicy,
    acknowledgedRequirements: [...draft.acknowledged],
    vaccinationDocument: draft.vaccinationDocument ?? pet.vaccinationDocument,
    notesToFacility: draft.notes.trim() || undefined,
    estimatedTotalSar: estimateTotal(facility, pet.species, draft.checkIn, draft.checkOut),
    status: 'requested', // BR-B-12: never "confirmed" on submission.
    createdAt: now,
    updatedAt: now,
  };
}

/** BR-B-14: the owner can cancel active requests or confirmed stays. */
export function canCancel(reservation: Reservation): boolean {
  return reservation.status === 'requested' || reservation.status === 'confirmed';
}

export const RESERVATION_STATUS_LABEL: Record<Reservation['status'], string> = {
  requested: 'Request sent · awaiting facility',
  confirmed: 'Confirmed by facility',
  declined: 'Declined by facility',
  cancelled: 'Cancelled',
};
