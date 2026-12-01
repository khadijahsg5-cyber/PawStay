# PawStay - Testing

## Commands

```bash
npm test            # run all unit/integration tests once (Vitest + jsdom)
npm run test:watch  # watch mode
npm run lint        # ESLint
npm run typecheck   # TypeScript, no emit
npm run build       # production build
npm run check       # all of the above in order (same as CI)
```

GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck, tests and build on every push to `main` and on every
pull request.

## Strategy

| Level | What | Where |
|---|---|---|
| Unit | Business rules as pure functions: filtering, dates, eligibility, validation, ownership, status transitions, ratings, opening hours | `src/**/logic.test.ts`, `src/utils/dates.test.ts` |
| Persistence | Namespaced keys, round trip, corrupted data, demo reset, unavailable storage | `src/services/storage.test.ts` |
| Integration (user flows) | Real routes and providers, driven with clicks and typing through Testing Library; results checked in the UI **and** in LocalStorage | `src/tests/flows.test.tsx` |
| Visual | Pages rendered in headless Chrome at 1280px and 375px and screenshots inspected manually | manual, see log below |

Test names cite business-rule IDs (e.g. `BR-B-04`), so a failing test points straight to the rule in
[business-rules.md](./business-rules.md).

jsdom does not implement `HTMLDialogElement.showModal()` or `matchMedia`, so `src/tests/setup.ts` provides minimal
stand-ins. Focus trapping inside dialogs is therefore not covered by the automated tests.

## Coverage by area

| Area | Rules | File | Tests |
|---|---|---|---|
| Facility filtering & accepted species | BR-B-01, BR-B-10 | `features/boarding/logic.test.ts` | 7 |
| Date validation | BR-B-02, BR-B-03 | `features/boarding/logic.test.ts`, `utils/dates.test.ts` | 2 + 4 |
| Reservation eligibility & request | BR-B-04..15 | `features/boarding/logic.test.ts` | 10 |
| Adoption listing create / edit / adopted | BR-A-01..06 | `features/adoption/logic.test.ts` | 11 |
| Clinic filtering & opening hours | BR-V-01, BR-V-05 | `features/veterinary/logic.test.ts` | 8 |
| Review create / edit / delete / rating | BR-V-02..04 | `features/reviews/logic.test.ts` | 6 |
| Saved items, registration, pet validation | BR-G-03..05 | `features/account/logic.test.ts` | 3 |
| LocalStorage persistence | - | `services/storage.test.ts` | 6 |
| UF-01 request a stay (sign-in → errors → acknowledgements → "request sent", persisted as `requested`) | BR-B-07, BR-B-09, BR-B-12 | `tests/flows.test.tsx` | 1 |
| UF-04 review a clinic (create → edit → delete with confirmation) | BR-V-02 | `tests/flows.test.tsx` | 1 |
| UF-03 publish and adopt a listing (validation → publish → mark adopted → read-only) | BR-A-02, BR-A-04 | `tests/flows.test.tsx` | 1 |

## Test log

Only results that were actually run are recorded here.

| Date | Phase | Files | Tests | Result | Notes |
|---|---|---|---|---|---|
| 2026-12-01 | 1 | 1 | 6 | Pass | Storage tests only |
| 2026-12-02 | 2-6 | 8 | 60 | Pass | All logic and flow tests; lint, typecheck and build also passed |

### Visual checks (2026-12-02)

Headless Chrome screenshots of Home, Find a Stay, a facility profile, Adoption, a listing, Find a Vet, a clinic profile
and the signed-out Account page, at 1280px wide and at 375px (rendered in a same-origin iframe, because headless Chrome
on Windows will not shrink the window below ~500px).

Issues found and fixed during the checks:

1. The yarn trail did not render at all, because the layer read its parent's ref before React had attached it. Fixed
   by having the layer measure itself.
2. The yarn ball and cat covered the hero search form. The animation layer now always sits behind the page content.
3. The ball and cat showed faintly through the semi-transparent "three steps" cards. The cards are now opaque.

Not verified: real-device testing, screen-reader testing, and browser-automation end-to-end tests. These are
recommended next steps for the HCI evaluation.
