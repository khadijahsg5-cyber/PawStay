import { describe, expect, it } from 'vitest';
import type { Reservation } from '@/types/models';
import { FACILITIES } from '@/data/facilities';
import { makeFacility, makePet } from '@/tests/fixtures';
import {
  buildReservation,
  checkPetEligibility,
  DEFAULT_FACILITY_FILTERS,
  estimateTotal,
  filterFacilities,
  freeSpacesForStay,
  requirementsFor,
  validateReservation,
  validateStayDates,
  type ReservationDraft,
} from './logic';

const TODAY = '2026-12-01';

describe('BF-01 facility filtering', () => {
  it('BR-B-01: defaults to cats and only shows dog-friendly facilities for dogs', () => {
    const cats = filterFacilities(FACILITIES, DEFAULT_FACILITY_FILTERS);
    const dogs = filterFacilities(FACILITIES, { ...DEFAULT_FACILITY_FILTERS, species: 'dog' });
    expect(DEFAULT_FACILITY_FILTERS.species).toBe('cat');
    expect(cats).toHaveLength(FACILITIES.filter((f) => f.acceptedSpecies.includes('cat')).length);
    expect(dogs.length).toBeGreaterThan(0);
    expect(dogs.every((f) => f.acceptedSpecies.includes('dog'))).toBe(true);
  });

  it('filters by district, price, accommodation and feeding', () => {
    const result = filterFacilities(FACILITIES, {
      ...DEFAULT_FACILITY_FILTERS,
      maxPrice: 90,
      accommodation: ['private-enclosure'],
      feeding: ['owner-brings-food'],
    });
    expect(result.length).toBeGreaterThan(0);
    for (const f of result) {
      expect(f.pricePerNightSar).toBeLessThanOrEqual(90);
      expect(f.accommodationTypes).toContain('private-enclosure');
      expect(f.feedingPolicies).toContain('owner-brings-food');
    }
    const district = filterFacilities(FACILITIES, { ...DEFAULT_FACILITY_FILTERS, districts: ['Al Shati'] });
    expect(district.map((f) => f.location.district)).toEqual(['Al Shati']);
  });

  it('uses the dog price when filtering dogs by price', () => {
    const dogFacility = makeFacility({ acceptedSpecies: ['cat', 'dog'], pricePerNightSar: 60, dogPricePerNightSar: 120 });
    expect(filterFacilities([dogFacility], { ...DEFAULT_FACILITY_FILTERS, species: 'dog', maxPrice: 100 })).toHaveLength(0);
    expect(filterFacilities([dogFacility], { ...DEFAULT_FACILITY_FILTERS, species: 'cat', maxPrice: 100 })).toHaveLength(1);
  });

  it('hides facilities by requirement filters', () => {
    const result = filterFacilities(FACILITIES, { ...DEFAULT_FACILITY_FILTERS, noMeetAndGreet: true, noBehavioralAssessment: true });
    expect(result.every((f) => !f.policy.preBoardingMeetingRequired && !f.policy.behavioralAssessmentRequired)).toBe(true);
  });

  it('filters by minimum PawStay rating', () => {
    const a = makeFacility({ id: 'a' });
    const b = makeFacility({ id: 'b' });
    expect(filterFacilities([a, b], { ...DEFAULT_FACILITY_FILTERS, minRating: 4 }, { a: 4.5, b: 3 }).map((f) => f.id)).toEqual(['a']);
  });

  it('BR-B-10: availability filter removes facilities full on any night', () => {
    const full = makeFacility({ id: 'full', capacity: 2, bookedSpaces: { '2026-12-11': 2 } });
    const open = makeFacility({ id: 'open', capacity: 2, bookedSpaces: { '2026-12-11': 1 } });
    const filters = { ...DEFAULT_FACILITY_FILTERS, checkIn: '2026-12-10', checkOut: '2026-12-13', onlyAvailable: true };
    expect(filterFacilities([full, open], filters).map((f) => f.id)).toEqual(['open']);
    expect(freeSpacesForStay(open, '2026-12-10', '2026-12-13')).toBe(1);
    // Check-out night itself is not counted
    expect(freeSpacesForStay(full, '2026-12-08', '2026-12-11')).toBe(2);
  });

  it('sorts by price', () => {
    const sorted = filterFacilities(FACILITIES, { ...DEFAULT_FACILITY_FILTERS, sort: 'price-asc' });
    const prices = sorted.map((f) => f.pricePerNightSar);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});

describe('BF-01 date validation', () => {
  it('BR-B-02: requires both dates, not in the past, check-out after check-in', () => {
    expect(validateStayDates('', '', TODAY)).toEqual({ checkIn: { code: 'checkInRequired' }, checkOut: { code: 'checkOutRequired' } });
    expect(validateStayDates('2026-11-30', '2026-12-03', TODAY).checkIn?.code).toBe('checkInPast');
    expect(validateStayDates('2026-12-05', '2026-12-05', TODAY).checkOut?.code).toBe('checkOutBeforeCheckIn');
    expect(validateStayDates('2026-12-05', '2026-12-08', TODAY)).toEqual({});
  });

  it('BR-B-03: enforces facility minimum and maximum nights', () => {
    const limits = { minimumNights: 2, maximumNights: 14 };
    expect(validateStayDates('2026-12-05', '2026-12-06', TODAY, limits).checkOut).toEqual({ code: 'minNights', values: { count: 2 } });
    expect(validateStayDates('2026-12-05', '2026-12-25', TODAY, limits).checkOut).toEqual({ code: 'maxNights', values: { count: 14 } });
    expect(validateStayDates('2026-12-05', '2026-12-07', TODAY, limits)).toEqual({});
  });
});

describe('BF-01 eligibility', () => {
  it('BR-B-04: rejects species the facility does not accept', () => {
    const issues = checkPetEligibility(makeFacility({ acceptedSpecies: ['cat'] }), makePet({ species: 'dog' }));
    expect(issues.map((i) => i.rule)).toContain('BR-B-04');
  });

  it('BR-B-05 / BR-B-06: age and neutering are facility-specific', () => {
    const strict = makeFacility({}, { minimumAgeMonths: 12, neuteringRequired: true });
    const relaxed = makeFacility({}, { minimumAgeMonths: 3, neuteringRequired: false });
    const kitten = makePet({ ageMonths: 6, isNeutered: false });
    expect(checkPetEligibility(strict, kitten).map((i) => i.rule)).toEqual(['BR-B-05', 'BR-B-06']);
    expect(checkPetEligibility(relaxed, kitten)).toEqual([]);
  });

  it('BR-B-15: blocks overlapping active requests for the same pet', () => {
    const facility = makeFacility();
    const pet = makePet();
    const existing = [{ petId: pet.id, status: 'requested', checkIn: '2026-12-10', checkOut: '2026-12-14' } as Reservation];
    expect(checkPetEligibility(facility, pet, { checkIn: '2026-12-12', checkOut: '2026-12-15', existing }).map((i) => i.rule)).toContain('BR-B-15');
    const cancelled = [{ ...existing[0]!, status: 'cancelled' } as Reservation];
    expect(checkPetEligibility(facility, pet, { checkIn: '2026-12-12', checkOut: '2026-12-15', existing: cancelled })).toEqual([]);
  });

  it('lists only the requirements a facility actually has', () => {
    const plain = requirementsFor(makeFacility({}, { behavioralAssessmentRequired: false, preBoardingMeetingRequired: false }));
    const strict = requirementsFor(makeFacility({}, { behavioralAssessmentRequired: true, preBoardingMeetingRequired: true }));
    expect(plain.map((r) => r.key)).not.toContain('meet-and-greet');
    expect(strict.map((r) => r.key)).toEqual(expect.arrayContaining(['assessment', 'meet-and-greet']));
  });
});

describe('BF-01 reservation request', () => {
  const facility = makeFacility(
    { accommodationTypes: ['private-room'], feedingPolicies: ['facility-provided'], capacity: 3 },
    { vaccinationDocumentRequired: true, preBoardingMeetingRequired: true, minimumNights: 1, maximumNights: 30 },
  );
  const pet = makePet();
  const fullDraft = (): ReservationDraft => ({
    checkIn: '2026-12-10',
    checkOut: '2026-12-13',
    petId: pet.id,
    accommodationType: 'private-room',
    feedingPolicy: 'facility-provided',
    acknowledged: requirementsFor(facility).map((r) => r.key),
    vaccinationDocument: { fileName: 'vaccines.pdf', uploadedAt: '2026-12-01T00:00:00Z' },
    notes: '',
  });

  it('accepts a complete, eligible request', () => {
    expect(validateReservation({ draft: fullDraft(), facility, pet, existing: [], today: TODAY })).toEqual({});
  });

  it('BR-B-08 / BR-B-09: requires acknowledgements and the vaccination document', () => {
    const errors = validateReservation({ draft: { ...fullDraft(), acknowledged: [], vaccinationDocument: undefined }, facility, pet, existing: [], today: TODAY });
    expect(JSON.stringify(errors.acknowledged)).toContain('reserve.requirement.meet-and-greet.title');
    expect(errors.vaccinationDocument).toBeDefined();
  });

  it('accepts a vaccination record already saved on the pet profile', () => {
    const petWithDoc = makePet({ vaccinationDocument: { fileName: 'card.jpg', uploadedAt: '2026-11-01T00:00:00Z' } });
    const errors = validateReservation({ draft: { ...fullDraft(), vaccinationDocument: undefined }, facility, pet: petWithDoc, existing: [], today: TODAY });
    expect(errors.vaccinationDocument).toBeUndefined();
  });

  it('BR-B-07: flags a pet whose profile says vaccinations are not up to date', () => {
    const errors = validateReservation({ draft: fullDraft(), facility, pet: makePet({ vaccinationsUpToDate: false }), existing: [], today: TODAY });
    expect(errors.eligibility?.map((m) => m.code)).toContain('vaccinationsOutOfDate');
  });

  it('BR-B-10 / BR-B-11: rejects full nights and options the facility does not offer', () => {
    const full = { ...facility, bookedSpaces: { '2026-12-11': 3 } };
    const errors = validateReservation({ draft: { ...fullDraft(), accommodationType: 'free-roam' }, facility: full, pet, existing: [], today: TODAY });
    expect(errors.availability).toBeDefined();
    expect(errors.accommodationType).toBeDefined();
  });

  it('BR-B-12 / BR-B-13: builds a "requested" reservation with an estimated total', () => {
    const r = buildReservation({ id: 'res_1', now: '2026-12-01T10:00:00Z', userId: 'usr-test', facility, pet, draft: fullDraft() });
    expect(r.status).toBe('requested');
    expect(r.estimatedTotalSar).toBe(3 * facility.pricePerNightSar);
    expect(estimateTotal(facility, 'cat', '2026-12-10', '2026-12-10')).toBe(0);
  });
});
