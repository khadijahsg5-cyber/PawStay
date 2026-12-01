/**
 * PawStay domain models.
 *
 * Every entity has a string `id`. Relationships are expressed by storing the
 * id of the related entity (e.g. `Reservation.facilityId`), the same way a
 * foreign key works in a relational database. This keeps the models easy to
 * translate into an ERD.
 *
 * Business function identifiers used across code and docs:
 *   BF-01  Pet Boarding Discovery and Reservation
 *   BF-02  Community Adoption and Rehoming
 *   BF-03  Veterinary Clinic Discovery and Review Management
 */

// ---------------------------------------------------------------------------
// Shared value types
// ---------------------------------------------------------------------------

export type Species = 'cat' | 'dog';

/** ISO calendar date without time, e.g. "2026-12-24". */
export type ISODate = string;
/** ISO timestamp, e.g. "2026-12-01T09:30:00.000Z". */
export type ISODateTime = string;

export type City = 'Jeddah';

export interface Location {
  city: City;
  district: string;
  /** Human-readable street address (fictional). */
  address: string;
  /** Position on PawStay's illustrated demonstration map, 0-100 on each axis. */
  mapPosition: { x: number; y: number };
}

export interface ContactInfo {
  phone: string;
  whatsapp?: string;
  email?: string;
  instagram?: string;
}

export type Weekday = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

/** One opening period per day. `null` means closed that day. Times are "HH:MM" 24h. */
export type OpeningHours = Record<Weekday, { open: string; close: string } | null>;

/** Illustration descriptor used to render an original SVG pet avatar. */
export interface PetAvatar {
  species: Species;
  /** Key into the coat palette, e.g. "ginger", "tuxedo", "cream". */
  coat: string;
  /** Pattern overlay, e.g. "tabby", "solid", "patched". */
  pattern: 'solid' | 'tabby' | 'patched' | 'pointed';
  /** Expression drives eyes/mouth in the illustration. */
  mood: 'content' | 'sleepy' | 'curious' | 'grumpy' | 'playful';
}

// ---------------------------------------------------------------------------
// Users and pets
// ---------------------------------------------------------------------------

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  district?: string;
  /** How the simulated sign-in happened. No credentials are ever stored. */
  authProvider: 'email' | 'google-demo';
  createdAt: ISODateTime;
}

export interface Pet {
  id: string;
  ownerId: User['id'];
  name: string;
  species: Species;
  breed: string;
  /** Approximate age in months; easier to validate than free text. */
  ageMonths: number;
  gender: 'male' | 'female';
  weightKg?: number;
  isNeutered: boolean;
  vaccinationsUpToDate: boolean;
  /** Name of the simulated uploaded vaccination record, if any. */
  vaccinationDocument?: SimulatedDocument;
  medicalNotes?: string;
  dietaryNotes?: string;
  temperament?: string;
  avatar: PetAvatar;
}

/** A file "upload" that never leaves the browser; only metadata is kept. */
export interface SimulatedDocument {
  fileName: string;
  uploadedAt: ISODateTime;
}

// ---------------------------------------------------------------------------
// BF-01 Pet Boarding
// ---------------------------------------------------------------------------

export type AccommodationType =
  | 'private-enclosure'
  | 'private-room'
  | 'free-roam'
  | 'supervised-group-play'
  | 'individual-care';

export type FeedingPolicy = 'facility-provided' | 'owner-brings-food' | 'special-diet-available';

export type SocializationPolicy = 'solo-only' | 'optional-group' | 'group-by-default';

/**
 * Facility-specific rules. These differ per facility - PawStay itself does not
 * impose universal boarding rules.
 */
export interface FacilityPolicy {
  vaccinationRequired: boolean;
  /** Vaccines the facility asks for, shown to the owner during reservation. */
  requiredVaccines: string[];
  vaccinationDocumentRequired: boolean;
  /** Minimum age in months accepted. */
  minimumAgeMonths: number;
  neuteringRequired: boolean;
  healthRequirements: string[];
  behavioralAssessmentRequired: boolean;
  preBoardingMeetingRequired: boolean;
  medicationPolicy: 'not-accepted' | 'oral-only' | 'oral-and-injectable';
  medicationNotes: string;
  checkIn: { from: string; until: string };
  checkOut: { from: string; until: string };
  /** Free cancellation if cancelled at least this many days before check-in. */
  freeCancellationDays: number;
  cancellationNotes: string;
  /** Minimum and maximum stay in nights. */
  minimumNights: number;
  maximumNights: number;
}

export interface FacilityService {
  name: string;
  /** Optional extra cost in SAR; undefined means included. */
  priceSar?: number;
}

export interface BoardingFacility {
  id: string;
  name: string;
  tagline: string;
  description: string;
  location: Location;
  contact: ContactInfo;
  openingHours: OpeningHours;
  pricePerNightSar: number;
  /** Price per night for dogs, when dogs are accepted. */
  dogPricePerNightSar?: number;
  acceptedSpecies: Species[];
  accommodationTypes: AccommodationType[];
  feedingPolicies: FeedingPolicy[];
  socialization: SocializationPolicy;
  policy: FacilityPolicy;
  services: FacilityService[];
  /** Total boarding spaces. */
  capacity: number;
  /** Booked spaces per date (ISO date -> count). Missing date = 0 booked. */
  bookedSpaces: Record<ISODate, number>;
  /** Illustration scene key for the facility header. */
  sceneKey: string;
  createdAt: ISODateTime;
}

export type ReservationStatus =
  /** Submitted through PawStay; the facility has not confirmed yet. */
  | 'requested'
  /** Simulated facility confirmation. */
  | 'confirmed'
  | 'declined'
  | 'cancelled';

export interface Reservation {
  id: string;
  userId: User['id'];
  facilityId: BoardingFacility['id'];
  petId: Pet['id'];
  checkIn: ISODate;
  checkOut: ISODate;
  accommodationType: AccommodationType;
  feedingPolicy: FeedingPolicy;
  /** Requirement keys the owner explicitly acknowledged. */
  acknowledgedRequirements: string[];
  vaccinationDocument?: SimulatedDocument;
  notesToFacility?: string;
  /** Estimated cost shown to the owner; paid directly to the facility, never through PawStay. */
  estimatedTotalSar: number;
  status: ReservationStatus;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

// ---------------------------------------------------------------------------
// BF-02 Adoption & Rehoming
// ---------------------------------------------------------------------------

export type ListingStatus = 'available' | 'pending' | 'adopted';
export type ListerType = 'individual' | 'rescue-organization' | 'facility';

export interface AdoptionListing {
  id: string;
  /** User who manages the listing. Seed listings belong to fictional community members. */
  listerId: string;
  listerName: string;
  listerType: ListerType;
  petName: string;
  species: Species;
  breed: string;
  ageMonths: number;
  gender: 'male' | 'female';
  district: string;
  healthStatus: string;
  vaccinationStatus: 'up-to-date' | 'partial' | 'none' | 'unknown';
  isNeutered: boolean;
  temperament: string[];
  goodWithCats: boolean | 'unknown';
  goodWithDogs: boolean | 'unknown';
  goodWithChildren: boolean | 'unknown';
  reasonForRehoming: string;
  adoptionConditions: string[];
  contactPreferences: Array<'pawstay-inquiry' | 'whatsapp' | 'phone' | 'email'>;
  story: string;
  avatar: PetAvatar;
  status: ListingStatus;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export interface AdoptionInquiry {
  id: string;
  listingId: AdoptionListing['id'];
  userId: User['id'];
  message: string;
  hasOtherPets: boolean;
  homeType: 'apartment' | 'villa' | 'other';
  preferredContact: 'pawstay-inquiry' | 'whatsapp' | 'phone' | 'email';
  status: 'sent' | 'withdrawn';
  createdAt: ISODateTime;
}

// ---------------------------------------------------------------------------
// BF-03 Veterinary Clinics
// ---------------------------------------------------------------------------

export type VetService =
  | 'general-checkup'
  | 'vaccination'
  | 'dental'
  | 'surgery'
  | 'grooming'
  | 'microchipping'
  | 'laboratory'
  | 'x-ray'
  | 'ultrasound'
  | 'dermatology'
  | 'hospitalization';

export interface VeterinaryClinic {
  id: string;
  name: string;
  description: string;
  location: Location;
  contact: ContactInfo;
  openingHours: OpeningHours;
  services: VetService[];
  acceptedSpecies: Array<Species | 'exotic'>;
  emergency: {
    available: boolean;
    is24Hours: boolean;
    notes: string;
  };
  /** Simulated Google data. Always labelled as demonstration content in the UI. */
  demoGoogle: {
    rating: number;
    reviewCount: number;
    reviews: Array<{ author: string; rating: number; text: string; relativeDate: string }>;
  };
  createdAt: ISODateTime;
}

// ---------------------------------------------------------------------------
// Reviews and saved items (shared)
// ---------------------------------------------------------------------------

export type ReviewTargetType = 'facility' | 'clinic';

export interface Review {
  id: string;
  targetType: ReviewTargetType;
  targetId: string;
  /** Seed reviews use fictional community member ids. */
  userId: string;
  authorName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type SavedItemType = 'facility' | 'listing' | 'clinic';

export interface SavedItem {
  id: string;
  userId: User['id'];
  itemType: SavedItemType;
  itemId: string;
  savedAt: ISODateTime;
}
