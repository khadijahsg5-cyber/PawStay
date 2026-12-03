import type { AdoptionInquiry, AdoptionListing, ListingStatus, Species } from '@/types/models';
import { msg, type Message } from '@/i18n/messages';

/* ==========================================================================
 * BF-02 Community Adoption and Rehoming - pure business logic
 * ========================================================================== */

/** Everything the listing form edits (system fields are added on create). */
export type ListingInput = Omit<
  AdoptionListing,
  'id' | 'listerId' | 'listerName' | 'listerType' | 'status' | 'createdAt' | 'updatedAt'
>;

export type ListingErrors = Partial<Record<keyof ListingInput, Message>>;

/** BR-A-01, BR-A-02 */
export function validateListing(input: ListingInput): ListingErrors {
  const e: ListingErrors = {};
  if (!input.petName.trim()) e.petName = msg('listingNameRequired');
  else if (input.petName.trim().length > 40) e.petName = msg('listingNameTooLong');
  if (input.species !== 'cat' && input.species !== 'dog') e.species = msg('speciesRequired');
  if (!Number.isFinite(input.ageMonths) || input.ageMonths < 1 || input.ageMonths > 300) e.ageMonths = msg('ageRange');
  if (input.gender !== 'male' && input.gender !== 'female') e.gender = msg('genderRequired');
  if (!input.district) e.district = msg('districtRequired');
  if (input.healthStatus.trim().length < 3) e.healthStatus = msg('healthRequired');
  if (!input.vaccinationStatus) e.vaccinationStatus = msg('vaccinationStatusRequired');
  if (input.reasonForRehoming.trim().length < 10) e.reasonForRehoming = msg('reasonTooShort');
  if (input.contactPreferences.length === 0) e.contactPreferences = msg('contactRequired');
  // BR-A-01: adoption is free - block anything that looks like a sale price.
  const priceLike = /\b(\d+\s?(sar|sr|riyals?)|price|for sale)\b/i;
  if ([input.story, input.reasonForRehoming, ...input.adoptionConditions].some((t) => priceLike.test(t))) {
    e.story = msg('noSalePrices');
  }
  return e;
}

type ListingResult = { ok: true; listings: AdoptionListing[]; listing: AdoptionListing } | { ok: false; error: Message };

export function createListing(
  listings: AdoptionListing[],
  params: { id: string; now: string; user: { id: string; fullName: string }; input: ListingInput },
): ListingResult {
  const errors = validateListing(params.input);
  if (Object.keys(errors).length) return { ok: false, error: Object.values(errors)[0]! };
  const listing: AdoptionListing = {
    ...normalise(params.input),
    id: params.id,
    listerId: params.user.id,
    listerName: params.user.fullName,
    listerType: 'individual',
    status: 'available',
    createdAt: params.now,
    updatedAt: params.now,
  };
  return { ok: true, listings: [...listings, listing], listing };
}

export function updateListing(listings: AdoptionListing[], listingId: string, userId: string, input: ListingInput, now: string): ListingResult {
  const existing = listings.find((l) => l.id === listingId);
  if (!existing) return { ok: false, error: msg('listingNotFound') };
  if (existing.listerId !== userId) return { ok: false, error: msg('editOwnListingsOnly') }; // BR-A-03
  if (existing.status === 'adopted') return { ok: false, error: msg('adoptedReadOnly') }; // BR-A-04
  const errors = validateListing(input);
  if (Object.keys(errors).length) return { ok: false, error: Object.values(errors)[0]! };
  const listing = { ...existing, ...normalise(input), updatedAt: now };
  return { ok: true, listings: listings.map((l) => (l.id === listingId ? listing : l)), listing };
}

/** BR-A-04 status transitions. */
const ALLOWED: Record<ListingStatus, ListingStatus[]> = {
  available: ['pending', 'adopted'],
  pending: ['available', 'adopted'],
  adopted: [],
};

export function canTransition(from: ListingStatus, to: ListingStatus): boolean {
  return ALLOWED[from].includes(to);
}

export function setListingStatus(listings: AdoptionListing[], listingId: string, userId: string, status: ListingStatus, now: string): ListingResult {
  const existing = listings.find((l) => l.id === listingId);
  if (!existing) return { ok: false, error: msg('listingNotFound') };
  if (existing.listerId !== userId) return { ok: false, error: msg('listerOnlyStatus') };
  if (!canTransition(existing.status, status)) return { ok: false, error: msg('statusTransition', { from: { term: `common.listingStatus.${existing.status}` }, to: { term: `common.listingStatus.${status}` } }) };
  const listing = { ...existing, status, updatedAt: now };
  return { ok: true, listings: listings.map((l) => (l.id === listingId ? listing : l)), listing };
}

export function removeListing(listings: AdoptionListing[], listingId: string, userId: string): { ok: true; listings: AdoptionListing[] } | { ok: false; error: Message } {
  const existing = listings.find((l) => l.id === listingId);
  if (!existing) return { ok: false, error: msg('listingNotFound') };
  if (existing.listerId !== userId) return { ok: false, error: msg('removeOwnListingsOnly') };
  return { ok: true, listings: listings.filter((l) => l.id !== listingId) };
}

function normalise(input: ListingInput): ListingInput {
  return {
    ...input,
    petName: input.petName.trim(),
    breed: input.breed.trim() || 'Unknown / mixed',
    healthStatus: input.healthStatus.trim(),
    reasonForRehoming: input.reasonForRehoming.trim(),
    story: input.story.trim(),
    temperament: input.temperament.map((t) => t.trim()).filter(Boolean),
    adoptionConditions: input.adoptionConditions.map((c) => c.trim()).filter(Boolean),
  };
}

// ---------------------------------------------------------------------------
// Browsing
// ---------------------------------------------------------------------------

export type AgeGroup = 'kitten' | 'young' | 'adult' | 'senior';

export function ageGroup(months: number): AgeGroup {
  if (months < 12) return 'kitten';
  if (months < 36) return 'young';
  if (months < 96) return 'adult';
  return 'senior';
}

export interface ListingFilters {
  query: string;
  species: Species | 'all';
  districts: string[];
  ageGroups: AgeGroup[];
  gender: 'any' | 'male' | 'female';
  goodWithCats: boolean;
  goodWithDogs: boolean;
  goodWithChildren: boolean;
  vaccinatedOnly: boolean;
  /** BR-A-06: adopted listings hidden by default. */
  showAdopted: boolean;
}

export const DEFAULT_LISTING_FILTERS: ListingFilters = {
  query: '',
  species: 'all',
  districts: [],
  ageGroups: [],
  gender: 'any',
  goodWithCats: false,
  goodWithDogs: false,
  goodWithChildren: false,
  vaccinatedOnly: false,
  showAdopted: false,
};

export function filterListings(listings: AdoptionListing[], f: ListingFilters): AdoptionListing[] {
  const q = f.query.trim().toLowerCase();
  return listings
    .filter((l) => {
      if (!f.showAdopted && l.status === 'adopted') return false;
      if (f.species !== 'all' && l.species !== f.species) return false;
      if (f.districts.length && !f.districts.includes(l.district)) return false;
      if (f.ageGroups.length && !f.ageGroups.includes(ageGroup(l.ageMonths))) return false;
      if (f.gender !== 'any' && l.gender !== f.gender) return false;
      if (f.goodWithCats && l.goodWithCats !== true) return false;
      if (f.goodWithDogs && l.goodWithDogs !== true) return false;
      if (f.goodWithChildren && l.goodWithChildren !== true) return false;
      if (f.vaccinatedOnly && l.vaccinationStatus !== 'up-to-date') return false;
      if (q) {
        const haystack = [l.petName, l.breed, l.district, ...l.temperament].join(' ').toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => statusOrder(a.status) - statusOrder(b.status) || b.createdAt.localeCompare(a.createdAt));
}

function statusOrder(s: ListingStatus): number {
  return s === 'available' ? 0 : s === 'pending' ? 1 : 2;
}

// ---------------------------------------------------------------------------
// Inquiries
// ---------------------------------------------------------------------------

/** BR-A-04, BR-A-05 */
export function inquiryBlocker(listing: AdoptionListing, userId: string | null, inquiries: AdoptionInquiry[]): Message | null {
  if (listing.status === 'adopted') return msg('alreadyAdopted', { pet: listing.petName });
  if (!userId) return null; // Sign-in is requested when they try.
  if (listing.listerId === userId) return msg('ownListing');
  if (inquiries.some((i) => i.listingId === listing.id && i.userId === userId && i.status === 'sent')) {
    return msg('inquiryAlreadySent', { pet: listing.petName });
  }
  return null;
}

export interface InquiryInput {
  message: string;
  homeType: AdoptionInquiry['homeType'] | '';
  hasOtherPets: boolean;
  preferredContact: AdoptionInquiry['preferredContact'] | '';
}

export function validateInquiry(input: InquiryInput): Partial<Record<keyof InquiryInput, Message>> {
  const e: Partial<Record<keyof InquiryInput, Message>> = {};
  if (input.message.trim().length < 20) e.message = msg('inquiryTooShort');
  if (input.message.length > 1000) e.message = msg('inquiryTooLong');
  if (!input.homeType) e.homeType = msg('homeTypeRequired');
  if (!input.preferredContact) e.preferredContact = msg('contactMethodRequired');
  return e;
}
