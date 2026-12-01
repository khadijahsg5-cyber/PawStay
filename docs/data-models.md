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

All keys are prefixed `pawstay:v1:`. Seed data is **not** stored; only user-generated records and
changes are, and they are merged with seed data at load time. The exact key list is completed as
features are implemented.

| Key | Contents |
|---|---|
| `session` | id of the signed-in demo user |
| `users` | demo users created via registration |
| *(more added per phase)* | |
