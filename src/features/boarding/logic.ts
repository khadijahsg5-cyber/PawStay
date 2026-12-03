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
import { msg, type Message } from '@/i18n/messages';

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
  checkIn?: Message;
  checkOut?: Message;
}

/** BR-B-02 and BR-B-03. */
export function validateStayDates(
  checkIn: string,
  checkOut: string,
  today: ISODate,
  limits?: { minimumNights: number; maximumNights: number },
): DateErrors {
  const errors: DateErrors = {};
  if (!checkIn) errors.checkIn = msg('checkInRequired');
  else if (!isValidISODate(checkIn)) errors.checkIn = msg('checkInInvalid');
  else if (checkIn < today) errors.checkIn = msg('checkInPast');

  if (!checkOut) errors.checkOut = msg('checkOutRequired');
  else if (!isValidISODate(checkOut)) errors.checkOut = msg('checkOutInvalid');

  if (!errors.checkIn && !errors.checkOut) {
    const nights = nightsBetween(checkIn, checkOut);
    if (nights <= 0) errors.checkOut = msg('checkOutBeforeCheckIn');
    else if (limits && nights < limits.minimumNights) errors.checkOut = msg('minNights', { count: limits.minimumNights });
    else if (limits && nights > limits.maximumNights) errors.checkOut = msg('maxNights', { count: limits.maximumNights });
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Eligibility & requirements
// ---------------------------------------------------------------------------

export interface EligibilityIssue {
  rule: string;
  message: Message;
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
    issues.push({ rule: 'BR-B-04', message: msg('speciesNotAccepted', { facility: facility.name, species: { term: `common.speciesPlural.${pet.species}` } }) });
  }
  if (pet.ageMonths < facility.policy.minimumAgeMonths) {
    issues.push({
      rule: 'BR-B-05',
      message: msg('petTooYoung', { pet: pet.name, age: { age: pet.ageMonths }, minAge: { age: facility.policy.minimumAgeMonths } }),
    });
  }
  if (facility.policy.neuteringRequired && !pet.isNeutered) {
    issues.push({ rule: 'BR-B-06', message: msg('neuteringRequired', { facility: facility.name }) });
  }
  if (facility.policy.medicationPolicy === 'not-accepted' && pet.medicalNotes?.trim()) {
    issues.push({ rule: 'BR-B-06a', message: msg('medicationNotAccepted', { pet: pet.name, facility: facility.name }) });
  }
  if (stay) {
    const clash = stay.existing.find(
      (r) =>
        r.petId === pet.id &&
        (r.status === 'requested' || r.status === 'confirmed') &&
        rangesOverlap(r.checkIn, r.checkOut, stay.checkIn, stay.checkOut),
    );
    if (clash) issues.push({ rule: 'BR-B-15', message: msg('overlappingStay', { pet: pet.name }) });
  }
  return issues;
}

export type RequirementKey = 'vaccinations' | 'health' | 'assessment' | 'meet-and-greet' | 'cancellation';

/**
 * A requirement the owner must acknowledge. Its title (and the description
 * of fixed rules) are translated in the UI from `key`; `details` holds the
 * facility's own wording from the seed data, which is not translated.
 */
export interface Requirement {
  key: RequirementKey;
  rule: string;
  details?: string[];
}

/** Facility-specific requirements the owner must acknowledge (BR-B-07, BR-B-09). */
export function requirementsFor(facility: BoardingFacility): Requirement[] {
  const p = facility.policy;
  const list: Requirement[] = [];
  if (p.vaccinationRequired) list.push({ key: 'vaccinations', rule: 'BR-B-07', details: p.requiredVaccines });
  if (p.healthRequirements.length) list.push({ key: 'health', rule: 'BR-B-07', details: p.healthRequirements });
  if (p.behavioralAssessmentRequired) list.push({ key: 'assessment', rule: 'BR-B-09' });
  if (p.preBoardingMeetingRequired) list.push({ key: 'meet-and-greet', rule: 'BR-B-09' });
  list.push({ key: 'cancellation', rule: 'BR-B-14', details: [p.cancellationNotes] });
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

/** One message per field; `eligibility` can hold several blockers at once. */
export type ReservationErrors = Partial<Record<keyof ReservationDraft | 'availability', Message>> & { eligibility?: Message[] };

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

  if (!pet) errors.petId = msg('petRequired');
  if (!draft.accommodationType) errors.accommodationType = msg('accommodationRequired');
  else if (!facility.accommodationTypes.includes(draft.accommodationType)) errors.accommodationType = msg('accommodationUnavailable'); // BR-B-11
  if (!draft.feedingPolicy) errors.feedingPolicy = msg('feedingRequired');
  else if (!facility.feedingPolicies.includes(draft.feedingPolicy)) errors.feedingPolicy = msg('feedingUnavailable');

  const eligibility: Message[] = [];
  if (pet) {
    const stay = !dateErrors.checkIn && !dateErrors.checkOut ? { checkIn: draft.checkIn, checkOut: draft.checkOut, existing } : undefined;
    eligibility.push(...checkPetEligibility(facility, pet, stay).map((i) => i.message));
  }

  if (!dateErrors.checkIn && !dateErrors.checkOut && freeSpacesForStay(facility, draft.checkIn, draft.checkOut) < 1) {
    errors.availability = msg('fullyBooked'); // BR-B-10
  }

  const missing = requirementsFor(facility).filter((r) => !draft.acknowledged.includes(r.key));
  if (missing.length) {
    errors.acknowledged = msg('acknowledgeMissing', { items: { list: missing.map((m) => ({ term: `reserve.requirement.${m.key}.title` as const })) } });
  }

  if (facility.policy.vaccinationRequired && pet && !pet.vaccinationsUpToDate) {
    // BR-B-07: the pet profile contradicts the facility requirement.
    eligibility.push(msg('vaccinationsOutOfDate', { pet: pet.name, facility: facility.name }));
  }
  if (eligibility.length) errors.eligibility = eligibility;

  if (facility.policy.vaccinationDocumentRequired && !draft.vaccinationDocument && !pet?.vaccinationDocument) {
    errors.vaccinationDocument = msg('vaccinationDocumentRequired'); // BR-B-08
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
