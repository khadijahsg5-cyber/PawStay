import { describe, expect, it } from 'vitest';
import { makeListing, makeListingInput } from '@/tests/fixtures';
import {
  createListing,
  DEFAULT_LISTING_FILTERS,
  filterListings,
  inquiryBlocker,
  removeListing,
  setListingStatus,
  updateListing,
  validateInquiry,
  validateListing,
} from './logic';

const NOW = '2026-12-01T10:00:00.000Z';
const owner = { id: 'usr-owner', fullName: 'Owner' };

describe('BF-02 listing validation', () => {
  it('BR-A-02: requires the key fields', () => {
    const errors = validateListing(makeListingInput({ petName: ' ', district: '', reasonForRehoming: 'short', contactPreferences: [] }));
    expect(Object.keys(errors)).toEqual(expect.arrayContaining(['petName', 'district', 'reasonForRehoming', 'contactPreferences']));
  });

  it('BR-A-01: rejects sale prices', () => {
    expect(validateListing(makeListingInput({ story: 'For sale, 500 SAR' })).story?.code).toBe('noSalePrices');
    expect(validateListing(makeListingInput())).toEqual({});
  });
});

describe('BF-02 listing management', () => {
  it('creates an available listing owned by the user, trimming input', () => {
    const res = createListing([], { id: 'lst-1', now: NOW, user: owner, input: makeListingInput({ petName: '  Luna ', adoptionConditions: ['Indoor', ' '] }) });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.listing).toMatchObject({ petName: 'Luna', listerId: 'usr-owner', status: 'available', adoptionConditions: ['Indoor'] });
    expect(res.listings).toHaveLength(1);
  });

  it('BR-A-03: only the lister can edit, change status or remove', () => {
    const listings = [makeListing()];
    expect(updateListing(listings, 'lst-test', 'someone-else', makeListingInput(), NOW).ok).toBe(false);
    expect(setListingStatus(listings, 'lst-test', 'someone-else', 'adopted', NOW).ok).toBe(false);
    expect(removeListing(listings, 'lst-test', 'someone-else').ok).toBe(false);

    const edited = updateListing(listings, 'lst-test', 'usr-owner', makeListingInput({ petName: 'Luna Bella' }), NOW);
    expect(edited.ok && edited.listing.petName).toBe('Luna Bella');
    expect(edited.ok && edited.listing.updatedAt).toBe(NOW);
  });

  it('BR-A-04: marks a pet as adopted and then makes the listing read-only', () => {
    const adopted = setListingStatus([makeListing()], 'lst-test', 'usr-owner', 'adopted', NOW);
    expect(adopted.ok).toBe(true);
    if (!adopted.ok) return;
    expect(adopted.listing.status).toBe('adopted');
    expect(setListingStatus(adopted.listings, 'lst-test', 'usr-owner', 'available', NOW).ok).toBe(false);
    expect(updateListing(adopted.listings, 'lst-test', 'usr-owner', makeListingInput(), NOW).ok).toBe(false);
  });

  it('allows pending -> available', () => {
    const pending = [makeListing({ status: 'pending' })];
    const res = setListingStatus(pending, 'lst-test', 'usr-owner', 'available', NOW);
    expect(res.ok && res.listing.status).toBe('available');
  });

  it('removes a listing', () => {
    const res = removeListing([makeListing()], 'lst-test', 'usr-owner');
    expect(res.ok && res.listings).toEqual([]);
  });
});

describe('BF-02 browsing and inquiries', () => {
  const listings = [
    makeListing({ id: 'a', species: 'cat', ageMonths: 6, goodWithDogs: true }),
    makeListing({ id: 'b', species: 'dog', ageMonths: 40, petName: 'Bunduq' }),
    makeListing({ id: 'c', status: 'adopted' }),
  ];

  it('BR-A-06: hides adopted listings by default', () => {
    expect(filterListings(listings, DEFAULT_LISTING_FILTERS).map((l) => l.id)).toEqual(expect.arrayContaining(['a', 'b']));
    expect(filterListings(listings, DEFAULT_LISTING_FILTERS).map((l) => l.id)).not.toContain('c');
    expect(filterListings(listings, { ...DEFAULT_LISTING_FILTERS, showAdopted: true })).toHaveLength(3);
  });

  it('filters by species, age group, compatibility and search text', () => {
    expect(filterListings(listings, { ...DEFAULT_LISTING_FILTERS, species: 'dog' }).map((l) => l.id)).toEqual(['b']);
    expect(filterListings(listings, { ...DEFAULT_LISTING_FILTERS, ageGroups: ['kitten'] }).map((l) => l.id)).toEqual(['a']);
    expect(filterListings(listings, { ...DEFAULT_LISTING_FILTERS, goodWithDogs: true }).map((l) => l.id)).toEqual(['a']);
    expect(filterListings(listings, { ...DEFAULT_LISTING_FILTERS, query: 'bund' }).map((l) => l.id)).toEqual(['b']);
  });

  it('BR-A-05: blocks own-listing, duplicate and adopted inquiries', () => {
    const l = makeListing();
    expect(inquiryBlocker(l, 'usr-owner', [])?.code).toBe('ownListing');
    const sent = [{ id: 'i', listingId: l.id, userId: 'u2', status: 'sent' } as never];
    expect(inquiryBlocker(l, 'u2', sent)?.code).toBe('inquiryAlreadySent');
    expect(inquiryBlocker(makeListing({ status: 'adopted' }), 'u2', [])?.code).toBe('alreadyAdopted');
    expect(inquiryBlocker(l, 'u3', sent)).toBeNull();
  });

  it('validates inquiry messages', () => {
    expect(Object.keys(validateInquiry({ message: 'hi', homeType: '', hasOtherPets: false, preferredContact: '' }))).toEqual(['message', 'homeType', 'preferredContact']);
    expect(validateInquiry({ message: 'Hello, I would love to adopt Luna!', homeType: 'villa', hasOtherPets: true, preferredContact: 'whatsapp' })).toEqual({});
  });
});
