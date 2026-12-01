/**
 * Central route map. Components build links with these helpers instead of
 * hard-coding strings, so a route can be renamed in one place.
 *
 * Login / registration, date picking, pet editing, inquiries, reviews and
 * filters are modals or drawers, not routes (see docs/system-architecture.md).
 */
export const paths = {
  home: '/',

  // BF-01 Pet Boarding Discovery and Reservation
  stays: '/stays',
  stay: (facilityId: string) => `/stays/${facilityId}`,
  reserve: (facilityId: string) => `/stays/${facilityId}/reserve`,

  // BF-02 Community Adoption and Rehoming
  adoption: '/adopt',
  adoptionListing: (listingId: string) => `/adopt/${listingId}`,
  newListing: '/adopt/new',
  editListing: (listingId: string) => `/adopt/${listingId}/edit`,

  // BF-03 Veterinary Clinic Discovery and Review Management
  vets: '/vets',
  vet: (clinicId: string) => `/vets/${clinicId}`,

  // Supporting functions
  saved: '/saved',
  account: '/account',
  accountSection: (section: AccountSection) => `/account/${section}`,

  styleGuide: '/styleguide',
} as const;

export type AccountSection = 'profile' | 'pets' | 'reservations' | 'listings' | 'reviews';
