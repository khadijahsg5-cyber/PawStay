# PawStay - Product Specification

> Status: living document. The **Status** columns are updated as each phase is implemented.
> PawStay is a frontend prototype. All businesses, people, reviews and ratings are fictional.

## 1. Vision

PawStay is a centralized, third-party discovery platform for pet owners in **Jeddah, Saudi Arabia**.
It helps owners find and compare **pet boarding** (primary service), **adopt or rehome** pets, and
**discover veterinary clinics**. Cats are the primary audience; dogs are supported where an individual
facility or clinic accepts them.

PawStay is **not** a pet hotel, clinic, shelter or management system. It never takes payments,
charges commissions, or provides animal care.

## 2. Problem

Boarding information in Jeddah is fragmented across WhatsApp, Instagram, phone calls, Google Maps
and word of mouth. Each facility has its own prices, accommodation, accepted species, feeding,
vaccination and behavioral-assessment rules, making comparison slow and error-prone. Adoption and
vet discovery suffer from the same fragmentation.

## 3. Users

| Persona | Goal |
|---|---|
| Traveling cat owner | Find a trusted stay that fits their cat's needs and dates |
| First-time adopter | Browse adoptable cats and contact the lister safely |
| Rehoming owner / rescuer | Publish and manage an adoption listing |
| Owner with a sick pet | Find a nearby clinic, check services and emergency hours |

## 4. Business functions

### BF-01 - Pet Boarding Discovery and Reservation (primary)

| ID | Requirement | Status |
|---|---|---|
| BF-01.1 | Search & filter facilities by district, dates, species (cat default), price, availability, rating, accommodation, feeding, socialization, requirements | Planned - Phase 3 |
| BF-01.2 | Compare facilities side by side | Planned - Phase 3 |
| BF-01.3 | Facility profile with all policies, services and reviews | Planned - Phase 3 |
| BF-01.4 | Reservation request flow: dates -> pet -> facility requirements -> acknowledgement -> submit | Planned - Phase 3 |
| BF-01.5 | Simulated vaccination document upload when the facility requires it | Planned - Phase 3 |
| BF-01.6 | Distinguish *request submitted* from *confirmed booking* | Planned - Phase 3 |
| BF-01.7 | Pet profile create / edit | Planned - Phase 3 |

### BF-02 - Community Adoption and Rehoming

| ID | Requirement | Status |
|---|---|---|
| BF-02.1 | Browse, search and filter adoption listings | Planned - Phase 4 |
| BF-02.2 | Pet listing details with illustrated avatar | Planned - Phase 4 |
| BF-02.3 | Save favorite listings | Planned - Phase 4 |
| BF-02.4 | Submit an adoption inquiry | Planned - Phase 4 |
| BF-02.5 | Create, edit, remove own listings | Planned - Phase 4 |
| BF-02.6 | Mark own listing as adopted | Planned - Phase 4 |

### BF-03 - Veterinary Clinic Discovery and Review Management

| ID | Requirement | Status |
|---|---|---|
| BF-03.1 | Search & filter clinics by district, services, species, open now / hours, emergency, rating | Planned - Phase 5 |
| BF-03.2 | Clinic profile with services, hours, emergency info and demonstration map | Planned - Phase 5 |
| BF-03.3 | Clearly labelled **simulated** Google rating and reviews | Planned - Phase 5 |
| BF-03.4 | Create, edit, delete own PawStay reviews | Planned - Phase 5 |

### Supporting functions

| ID | Requirement | Status |
|---|---|---|
| SF-01 | Simulated email registration / login and simulated Google sign-in | Planned - Phase 2 |
| SF-02 | Profile management | Planned - Phase 6 |
| SF-03 | Saved facilities, listings and clinics | Planned - Phase 6 |
| SF-04 | Personal sections: reservations, listings, reviews, pets | Planned - Phase 6 |
| SF-05 | Demo reset (clears all PawStay LocalStorage data) | Utility done - UI in Phase 2 |

## 5. Out of scope

Real payments or fees, pet tracking / care timelines / daily updates, staff or admin dashboards,
internal hotel management, real authentication, real databases, live Google APIs, production
backend, veterinary appointment booking, consultations, medical records or diagnoses.

## 6. Non-functional requirements

- **Accessibility:** WCAG 2.2 AA text contrast, full keyboard operation, visible focus, focus
  management in dialogs, `prefers-reduced-motion` support.
- **Responsiveness:** usable from 360px wide phones to desktop.
- **Honesty:** fictional data is labelled; simulated Google content is labelled "Demo"; reservation
  requests are never presented as confirmed bookings.
- **Privacy:** no passwords or real credentials are stored; LocalStorage holds demo data only.
- **Maintainability:** typed models, business logic separated from UI, automated tests.

## 7. Visual identity

See [design-system.md](./design-system.md). Original flat-vector illustration system with a recurring
cat mascot; cozy blush / cream / charcoal / coral palette; Fredoka + Nunito type.
