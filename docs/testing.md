# PawStay - Testing

## Commands

```bash
npm test            # run all unit/integration tests once (Vitest + jsdom)
npm run test:watch  # watch mode
npm run lint        # ESLint
npm run typecheck   # TypeScript, no emit
npm run build       # production build
npm run check       # all of the above in order
```

## Strategy

- **Business logic** (filtering, date validation, reservation eligibility, listing rules, review
  rules) is written as pure functions and unit-tested directly - this is where most tests live.
- **Persistence** is tested against jsdom's LocalStorage.
- **Interaction tests** use Testing Library to drive real UI flows (e.g. submitting a reservation
  form) rather than snapshotting markup.
- **Visual checks** are done by rendering pages in a headless browser at desktop and mobile widths.

## Test log

Only results that were actually run are recorded here.

| Date | Phase | Suites | Tests | Result | Notes |
|---|---|---|---|---|---|
| 2026-12-01 | 1 | 1 | 6 | Pass | `services/storage.test.ts`: key namespacing, round-trip, missing key, corrupted JSON, demo reset keeps foreign keys, unavailable store |

Lint, typecheck and production build also passed on 2026-12-01 (Phase 1).

## Planned test coverage

| Area | Rules | Phase |
|---|---|---|
| Facility filtering & accepted species | BR-B-01 | 3 |
| Date validation | BR-B-02, BR-B-03 | 3 |
| Reservation eligibility | BR-B-04..11, BR-B-15 | 3 |
| Adoption listing create / edit / adopted | BR-A-02..06 | 4 |
| Clinic filtering & open-now | BR-V-05 | 5 |
| Review create / edit / delete | BR-V-02..04 | 5 |
| LocalStorage persistence | - | 1 ✅ |
