# PawStay - Business Rules

Each rule has a stable ID so it can be traced to code (`src/features/*/logic.ts`, where comments cite the IDs) and to tests (`*.test.ts`, whose test names cite the IDs).
"Facility rule" means the rule's *value* comes from the individual facility's `FacilityPolicy`;
PawStay never applies one universal boarding policy.

## General (BR-G)

| ID | Rule |
|---|---|
| BR-G-01 | PawStay does not process payments or charge fees. Prices are shown in SAR for information only and are paid directly to the provider. |
| BR-G-02 | All seed businesses, people, reviews and ratings are fictional and the UI says so. |
| BR-G-03 | Actions that create or change user data (reserve, list, inquire, review, save) require a signed-in (simulated) user. Browsing does not. |
| BR-G-04 | Users may only edit or delete content they created. |
| BR-G-05 | No passwords or real credentials are ever persisted. |

## BF-01 Boarding (BR-B)

| ID | Rule |
|---|---|
| BR-B-01 | Default species filter is **cat**. Dogs appear only for facilities whose `acceptedSpecies` includes `dog`. |
| BR-B-02 | Check-in must be today or later; check-out must be after check-in. |
| BR-B-03 | Stay length must be within the facility's `minimumNights` .. `maximumNights` (facility rule). |
| BR-B-04 | The selected pet's species must be accepted by the facility. |
| BR-B-05 | The pet must meet the facility's `minimumAgeMonths` (facility rule). |
| BR-B-06 | If `neuteringRequired`, the pet must be neutered (facility rule). |
| BR-B-06a | If the facility does not accept medication (`medicationPolicy: not-accepted`) and the pet profile has medical notes, the pet is flagged as ineligible so the owner contacts the facility first. |
| BR-B-07 | If `vaccinationRequired`, the owner must confirm vaccinations are up to date, and the pet profile must not say otherwise (facility rule). |
| BR-B-08 | If `vaccinationDocumentRequired`, a (simulated) vaccination document must be attached to the request or already saved on the pet profile (facility rule). |
| BR-B-09 | If `behavioralAssessmentRequired` or `preBoardingMeetingRequired`, the owner must acknowledge it before submitting (facility rule). |
| BR-B-10 | The facility must have at least one free space on **every** night of the stay (capacity minus `bookedSpaces`). |
| BR-B-11 | The selected accommodation type and feeding option must be ones the facility offers. |
| BR-B-12 | A submitted reservation has status `requested`. It is shown as "Request sent - awaiting facility confirmation", never as a confirmed booking. |
| BR-B-13 | Estimated total = nights x nightly price for the pet's species (+ selected paid services). Shown as an estimate. |
| BR-B-14 | A user may cancel their own `requested` or `confirmed` reservation. The facility's cancellation terms are displayed; PawStay does not enforce refunds. |
| BR-B-15 | A user cannot have two active reservations for the same pet with overlapping dates. |

## BF-02 Adoption (BR-A)

| ID | Rule |
|---|---|
| BR-A-01 | Adoption is free on PawStay; listings may not include a sale price. |
| BR-A-02 | Required listing fields: pet name, species, age, gender, district, health status, vaccination status, reason for rehoming, at least one contact preference. |
| BR-A-03 | Only the lister may edit, remove or change the status of a listing. |
| BR-A-04 | Status flow: `available` -> `pending` -> `adopted` (lister may also move `pending` back to `available`). An `adopted` listing is read-only and no longer accepts inquiries. |
| BR-A-05 | A user cannot send an inquiry for their own listing, nor a second active inquiry for the same listing. |
| BR-A-06 | Adopted listings are hidden from browse results by default but stay visible to their lister and via direct link. |

## BF-03 Veterinary (BR-V)

| ID | Rule |
|---|---|
| BR-V-01 | Google ratings and reviews are simulated demonstration content and are always labelled as such. They are never mixed into the PawStay rating. |
| BR-V-02 | A user may write at most one PawStay review per clinic; they can edit or delete it. |
| BR-V-03 | Review rating is an integer 1-5; title 3-80 characters; body 10-1000 characters. |
| BR-V-04 | PawStay average rating is computed only from PawStay reviews. |
| BR-V-05 | "Open now" is computed from the clinic's opening hours in Asia/Riyadh time. A clinic flagged 24 hours is always open. |
| BR-V-06 | PawStay does not book vet appointments or provide medical advice. |

The same review rules (BR-V-02..04) apply to boarding facility reviews.

## Traceability

| Rules | Implemented in | Tested in |
|---|---|---|
| BR-B-01..15 | `src/features/boarding/logic.ts` | `src/features/boarding/logic.test.ts`, `src/tests/flows.test.tsx` (UF-01) |
| BR-A-01..06 | `src/features/adoption/logic.ts` | `src/features/adoption/logic.test.ts`, `src/tests/flows.test.tsx` (UF-03) |
| BR-V-01..05 | `src/features/veterinary/logic.ts`, `src/features/reviews/logic.ts` | `src/features/veterinary/logic.test.ts`, `src/features/reviews/logic.test.ts`, `src/tests/flows.test.tsx` (UF-04) |
| BR-G-03..05 | `src/context/AppStore.tsx`, `src/features/account/AuthDialog.tsx` | ownership checks in the logic tests above |
