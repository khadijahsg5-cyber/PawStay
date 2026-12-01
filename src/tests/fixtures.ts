import type { AdoptionListing, BoardingFacility, Pet } from '@/types/models';
import { FACILITIES } from '@/data/facilities';
import type { ListingInput } from '@/features/adoption/logic';

/** Small builders so each test states only what matters to it. */

export function makeFacility(overrides: Partial<BoardingFacility> = {}, policy: Partial<BoardingFacility['policy']> = {}): BoardingFacility {
  const base = FACILITIES[0]!;
  return {
    ...base,
    id: 'fac-test',
    name: 'Test Cattery',
    capacity: 5,
    bookedSpaces: {},
    ...overrides,
    policy: { ...base.policy, ...policy },
  };
}

export function makePet(overrides: Partial<Pet> = {}): Pet {
  return {
    id: 'pet-test',
    ownerId: 'usr-test',
    name: 'Mishmish',
    species: 'cat',
    breed: 'Domestic shorthair',
    ageMonths: 24,
    gender: 'female',
    isNeutered: true,
    vaccinationsUpToDate: true,
    avatar: { species: 'cat', coat: 'ginger', pattern: 'tabby', mood: 'content' },
    ...overrides,
  };
}

export function makeListingInput(overrides: Partial<ListingInput> = {}): ListingInput {
  return {
    petName: 'Luna',
    species: 'cat',
    breed: 'Domestic shorthair',
    ageMonths: 18,
    gender: 'female',
    district: 'Al Rawdah',
    healthStatus: 'Healthy',
    vaccinationStatus: 'up-to-date',
    isNeutered: true,
    temperament: ['Calm'],
    goodWithCats: true,
    goodWithDogs: 'unknown',
    goodWithChildren: true,
    reasonForRehoming: 'Moving abroad next month',
    adoptionConditions: ['Indoor home'],
    contactPreferences: ['pawstay-inquiry'],
    story: 'Loves blankets.',
    avatar: { species: 'cat', coat: 'ginger', pattern: 'tabby', mood: 'content' },
    ...overrides,
  };
}

export function makeListing(overrides: Partial<AdoptionListing> = {}): AdoptionListing {
  return {
    ...makeListingInput(),
    id: 'lst-test',
    listerId: 'usr-owner',
    listerName: 'Owner',
    listerType: 'individual',
    status: 'available',
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-01T00:00:00.000Z',
    ...overrides,
  };
}
