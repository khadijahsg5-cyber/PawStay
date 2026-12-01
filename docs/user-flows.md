# PawStay - User Flows

Flows describe the intended journeys; each is marked with its implementation status.

## UF-01 Find a stay and request a reservation (BF-01) - *Planned, Phase 3*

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
  O --> P[Request sent - awaiting facility confirmation]
```

## UF-02 Adopt a pet (BF-02) - *Planned, Phase 4*

Browse listings → filter → open profile → save (optional) → sign in if needed →
send inquiry (modal) → confirmation → inquiry visible under Account.

## UF-03 Rehome a pet (BF-02) - *Planned, Phase 4*

Account or Adoption → "List a pet" → form with validation → preview → publish →
manage: edit / mark pending / mark adopted / remove (confirmation dialog).

## UF-04 Find a vet and review it (BF-03) - *Planned, Phase 5*

Find a Vet → filter (open now, emergency, services, species) → clinic profile →
read PawStay reviews and the labelled demo Google reviews → write / edit / delete own review (modal).

## UF-05 Sign in (SF-01) - *Planned, Phase 2*

Account menu → modal with "Sign in" / "Create account" / "Continue with Google (demo)" →
simulated session stored in LocalStorage → returns user to the action they started.

## UF-06 Reset demo (SF-05) - *Utility implemented, UI planned*

Footer / account menu → "Reset demo data" → confirmation dialog → all PawStay LocalStorage keys removed.
