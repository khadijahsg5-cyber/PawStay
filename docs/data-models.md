# PawStay - Data Models

Source of truth: [`src/types/models.ts`](../src/types/models.ts). This document summarises entities
and relationships for the ERD / UML. `PK` = primary key, `FK` = foreign key (stored id).

## Entity summary

| Entity | Key attributes | Relationships |
|---|---|---|
| **User** | `id` PK, fullName, email, phone?, district?, authProvider (`email`/`google-demo`), createdAt | 1-N Pet, 1-N Reservation, 1-N AdoptionListing, 1-N AdoptionInquiry, 1-N Review, 1-N SavedItem |
| **Pet** | `id` PK, `ownerId` FK→User, name, species, breed, ageMonths, gender, isNeutered, vaccinationsUpToDate, vaccinationDocument?, notes, avatar | N-1 User, 1-N Reservation |
| **BoardingFacility** | `id` PK, name, description, location, contact, openingHours, pricePerNightSar, dogPricePerNightSar?, acceptedSpecies[], accommodationTypes[], feedingPolicies[], socialization, policy, services[], capacity, bookedSpaces | 1-1 FacilityPolicy (embedded), 1-N Reservation, 1-N Review |
| **FacilityPolicy** *(embedded in facility)* | vaccination rules, minimumAgeMonths, neuteringRequired, health requirements, behavioralAssessmentRequired, preBoardingMeetingRequired, medicationPolicy, check-in/out windows, cancellation, min/max nights | part of BoardingFacility |
| **Reservation** | `id` PK, `userId` FK, `facilityId` FK, `petId` FK, checkIn, checkOut, accommodationType, feedingPolicy, acknowledgedRequirements[], vaccinationDocument?, estimatedTotalSar, status | N-1 User, N-1 BoardingFacility, N-1 Pet |
| **AdoptionListing** | `id` PK, `listerId` FK→User, pet details, healthStatus, vaccinationStatus, temperament[], compatibility, reasonForRehoming, adoptionConditions[], contactPreferences[], status | N-1 User, 1-N AdoptionInquiry |
| **AdoptionInquiry** | `id` PK, `listingId` FK, `userId` FK, message, homeType, hasOtherPets, preferredContact, status | N-1 AdoptionListing, N-1 User |
| **VeterinaryClinic** | `id` PK, name, location, contact, openingHours, services[], acceptedSpecies[], emergency, demoGoogle | 1-N Review |
| **Review** | `id` PK, targetType (`facility`/`clinic`), `targetId` FK, `userId` FK, rating 1-5, title, body | N-1 User, N-1 BoardingFacility *or* VeterinaryClinic (polymorphic) |
| **SavedItem** | `id` PK, `userId` FK, itemType (`facility`/`listing`/`clinic`), `itemId` FK | N-1 User, N-1 target (polymorphic) |

## Enumerations

| Enum | Values |
|---|---|
| Species | `cat`, `dog` |
| AccommodationType | `private-enclosure`, `private-room`, `free-roam`, `supervised-group-play`, `individual-care` |
| FeedingPolicy | `facility-provided`, `owner-brings-food`, `special-diet-available` |
| SocializationPolicy | `solo-only`, `optional-group`, `group-by-default` |
| ReservationStatus | `requested`, `confirmed`, `declined`, `cancelled` |
| ListingStatus | `available`, `pending`, `adopted` |
| ListerType | `individual`, `rescue-organization`, `facility` |
| VetService | `general-checkup`, `vaccination`, `dental`, `surgery`, `grooming`, `microchipping`, `laboratory`, `x-ray`, `ultrasound`, `dermatology`, `hospitalization` |

## ERD sketch

```mermaid
erDiagram
  USER ||--o{ PET : owns
  USER ||--o{ RESERVATION : requests
  USER ||--o{ ADOPTION_LISTING : lists
  USER ||--o{ ADOPTION_INQUIRY : sends
  USER ||--o{ REVIEW : writes
  USER ||--o{ SAVED_ITEM : saves
  PET ||--o{ RESERVATION : "is boarded in"
  BOARDING_FACILITY ||--o{ RESERVATION : receives
  BOARDING_FACILITY ||--o{ REVIEW : "is reviewed in"
  VETERINARY_CLINIC ||--o{ REVIEW : "is reviewed in"
  ADOPTION_LISTING ||--o{ ADOPTION_INQUIRY : receives
```

## Persistence keys (LocalStorage)

All keys are prefixed `pawstay:v1:`. Seed data (`src/data`) is **not** stored. Only records created in the browser
are stored, and they are merged with the seed data when read (see `src/context/AppStore.tsx`).

| Key | Contents | Type |
|---|---|---|
| `users` | Demo accounts created in this browser (no passwords) | `User[]` |
| `session` | id of the signed-in demo user, or `null` | `string \| null` |
| `pets` | Pet profiles of all local users | `Pet[]` |
| `reservations` | Stay requests and their (simulated) status | `Reservation[]` |
| `listings` | Adoption listings created by local users | `AdoptionListing[]` |
| `inquiries` | Adoption inquiries sent by local users | `AdoptionInquiry[]` |
| `reviews` | PawStay reviews written by local users | `Review[]` |
| `saved` | Saved facilities, listings and clinics | `SavedItem[]` |

**Reset:** `clearAllPawStayData()` removes every key starting with `pawstay:` (any version) and leaves other keys alone.

## Seed data volume

| Entity | Count | Notes |
|---|---|---|
| BoardingFacility | 8 | 2 accept dogs; policies deliberately differ |
| VeterinaryClinic | 8 | 5 offer emergency care, 1 is 24/7, 1 is overnight |
| AdoptionListing | 10 | 8 available, 1 pending, 1 adopted; 1 dog |
| Review | 14 | 10 facility, 4 clinic (fictional community members) |
