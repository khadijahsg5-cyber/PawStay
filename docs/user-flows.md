# PawStay - User Flows

Flows describe the implemented journeys. UF-01, UF-03 and UF-04 are covered by automated end-to-end tests in `src/tests/flows.test.tsx`.

## UF-01 Find a stay and request a reservation (BF-01) - *Implemented*

```mermaid
flowchart LR
  A[Home / Find a Stay] --> B[Set district, dates, species]
  B --> C[Filter & sort results]
  C --> D{Compare?}
  D -- yes --> E[Compare tray: up to 3]
  D -- no --> F
  E --> F[Facility profile]
  F --> G[Review requirements]
  G --> H[Reserve]
  H --> I{Signed in?}
  I -- no --> J[Sign-in modal] --> K
  I -- yes --> K[Choose / create pet]
  K --> L[Eligibility check: species, age, nights, capacity]
  L -- fails --> M[Explain why + how to fix]
  L -- passes --> N[Acknowledge requirements + vaccination document]
  N --> O[Submit request]
  O --> V{Valid?}
  V -- no --> W[Error summary receives focus; fields marked]
  W --> N
  V -- yes --> P[Request sent - awaiting facility confirmation]
  P --> Q[Account: stay requests - cancel, or demo-simulate facility reply]
```

## UF-02 Adopt a pet (BF-02) - *Implemented*

Browse listings → filter → open profile → save (optional) → sign in if needed →
send inquiry (modal) → confirmation → inquiry visible under Account.

## UF-03 Rehome a pet (BF-02) - *Implemented*

Adoption → "Rehome a pet" (or Account → Listings → "New listing") → form with validation and a live avatar
preview → publish → listing page shows owner controls: edit / mark pending / mark available / mark adopted (confirmation)
/ remove (confirmation). Adopted listings become read-only.

## UF-04 Find a vet and review it (BF-03) - *Implemented*

Find a Vet → filter (open now, emergency, services, species) → clinic profile →
read PawStay reviews and the labelled demo Google reviews → write / edit / delete own review (modal).

## UF-05 Sign in (SF-01) - *Implemented*

Header "Sign in" (or any action that needs an account) → modal with email sign-in / "Create an account" /
"Google (demo)" / "Use demo account" → simulated session stored in LocalStorage → the action the user started continues.

## UF-06 Reset demo (SF-05) - *Implemented*

Footer → "Reset demo data" → confirmation dialog → all PawStay LocalStorage keys removed → app reloads at the homepage.

## Implementation notes

- The reservation flow is a single page with five numbered steps (dates, pet, room and food, requirements, notes) and a sticky summary. This avoids page transitions, and every step stays visible for review.
- Sign-in is a modal. When an action needs an account (save, review, inquire, reserve), the modal opens and the original action continues automatically after sign-in.
- Modals never open other modals. Adding a pet during a reservation opens one dialog from the page itself.
