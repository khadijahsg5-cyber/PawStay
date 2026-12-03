# AI Development Log

PawStay is an AI-assisted student project. This log records what the AI assistant (Claude Code)
was asked to do, what it decided, and how the work was verified, so the team can explain and defend
every part of the code.

## Session 1 - 2026-12-01

### Prompt (summary of the actual request)

The student supplied a full product brief: build PawStay, an interactive frontend prototype for
pet boarding (primary), adoption/rehoming and vet discovery in Jeddah; React + Vite + TypeScript +
Tailwind + React Router + LocalStorage + Vitest; original illustrated visual identity inspired by
two local reference images; signature scroll-driven cat-and-yarn homepage animation; incremental
commits pushed to GitHub; documentation for ERD/UML work; work in six phases, reporting after each.

### Environment inspection

- Node 24.19, npm 11.17, Git 2.56, GitHub CLI authenticated with `repo` and `workflow` scopes.
- Existing private repository `PawStay` (one "Initial commit" with a README) was cloned and reused
  rather than creating a second repository.
- Two reference images found in Downloads; copied to a git-ignored `references/` folder.

### Decisions

| Decision | Reason |
|---|---|
| Reuse the existing `PawStay` repo | Avoids a duplicate repository; GitHub names are case-insensitive |
| App at repository root (no nested `pawstay/` folder) | The repo *is* the project; simpler commands |
| TypeScript pinned to `~6.0.3` | `typescript-eslint@8.74` peer range is `<6.1.0`; TS 7 would break linting |
| Reference 1 → logo idea; reference 2 → style | Matches the brief; reference 2 has the blush/charcoal/coral palette the brief mentions |
| Parametric SVG pets instead of image files | One drawing reused for every avatar ensures consistent proportions and is easy to vary with data |
| Coral buttons use dark ink text | Measured: white on coral = 3.03:1 (fails AA); ink on coral = 4.81:1 |
| LocalStorage keys namespaced + versioned | Safe demo reset and future schema changes |

### Modifications after review

- Logo tail was clipped by the 64×64 canvas and read like a mug handle in a rendered screenshot;
  canvas widened to 72×64 and tail redrawn as an upward curl.
- Placeholder home heading overflowed at mobile width; made responsive.

### Verification

- `npm run lint`, `npm run typecheck`, `npm test` (6/6 passing), `npm run build` - all succeeded.
- Rendered `/styleguide` and `/` in headless Chrome at 1280px and 390px and inspected the screenshots.

## Session 1, continued - 2026-12-01/02: Phases 2-6

### Prompt

After Phase 1 the student asked: *"so u only did the style guide? do the whole project please"*. The assistant then
implemented Phases 2-6 in one pass instead of stopping for a report after each phase.

### What was built

- **Phase 2:** app shell (header with account menu and mobile menu, footer with demo reset, skip link), toast messages,
  simulated sign-in (email, "Google (demo)", ready-made demo account), the homepage with the scroll-driven yarn
  animation, and the illustration scenes.
- **Phase 3 (BF-01):** fictional data for 8 facilities, filters, compare tray and table, facility profiles, a
  single-page reservation request with eligibility checks, simulated vaccination-record upload, confirmation, and
  pet profiles with an avatar designer.
- **Phase 4 (BF-02):** fictional data for 10 listings, the adoption board with filters, listing profiles, inquiries,
  create/edit form, and status management (pending / available / adopted / remove).
- **Phase 5 (BF-03):** fictional data for 8 clinics, filters including "open now" in Jeddah time, the illustrated map,
  clinic profiles, labelled demo Google ratings, and the shared review section (create / edit / delete).
- **Phase 6:** saved items, account sections, route-level code splitting, 54 new tests (60 in total), docs updated to
  match the code.

### Decisions

| Decision | Reason |
|---|---|
| One `AppStore` context and pure `logic.ts` functions instead of Redux | Small app; rules stay testable and explainable without React |
| Seed data is never persisted; only user records are | Stored data stays small, and edits to the fictional data show up without a reset |
| Native `<dialog>` for every modal | Accessible focus handling for free; no dependency |
| `requireAuth(reason, then)` pattern | Signing in never loses the action the user started (HCI: user control and continuity) |
| Reservation as one page with numbered steps, not a wizard | Fewer page transitions (brief); one error summary; easy to review before sending |
| Status `requested` on submit plus a "Demo only: simulate facility reply" control | Keeps request and confirmed booking clearly separate (BR-B-12) while still demonstrating the full lifecycle |
| Opening hours computed in UTC+3 | Jeddah has no daylight saving; overnight and 24h slots handled explicitly |
| Demo Google ratings never feed filters or the PawStay average | Honesty requirement (BR-V-01) |
| Facility occupancy generated relative to today | The availability filter works whatever day the demo is opened |

### Problems found and how they were fixed

| Problem | How it was found | Fix |
|---|---|---|
| `react-hooks/set-state-in-effect` lint errors when closing menus on navigation | ESLint | Switched to React's "adjust state during render" pattern |
| `<foreignObject>` used to nest pet drawings inside scenes | Code review before running | Nested `<svg>` elements directly |
| Single-number `stroke-dasharray` would repeat dashes instead of drawing one growing line | Code review | Derived a `"<length> 100000"` value with `useTransform` |
| **Yarn trail not rendering at all** | Desktop screenshot showed no thread | A child's layout effect runs before the parent's ref is attached, so the layer now measures itself |
| Yarn ball and cat covering the search form and labels | Screenshots at 1280px and 375px | Animation layer kept entirely behind content; step cards made opaque |
| Phone screenshots blank | Headless Chrome screenshot | Not an app bug: a same-origin debug page showed the page rendering with no errors. Screenshots were retaken from a same-origin iframe. A resize-loop guard was added to the trail anyway |
| 588 kB main bundle warning | `vite build` | Lazy routes for every page except Home, and a lazy-loaded yarn animation: main chunk 439 kB |

### Verification

- `npm run check` (lint, typecheck, 60/60 tests, build) passed on 2026-12-02.
- Headless Chrome screenshots of all main pages at desktop and phone width were inspected (see `testing.md`).
- Not done: screen-reader testing, real-device testing, usability testing with participants.

## Session 2 - 2026-12-03: English / Arabic with right-to-left layout

### Prompt

Add an English/Arabic language switcher (header, desktop and mobile), translate all UI text into warm, natural
Arabic for pet owners in Jeddah, mirror the layout for RTL without redesigning it, keep the seed data in English,
store all text in editable `en.json` / `ar.json` files, add tests and docs, and open a pull request.

### What was built

- `src/i18n`: dictionaries (≈850 English keys; Arabic adds the extra plural forms), a typed `translate()` with
  `Intl.PluralRules`, English fallback, a language store persisted as `pawstay:v1:language`, `useI18n()` and `<Trans>`.
- Every page and component now reads its text from the dictionaries, including aria-labels, toasts, dialogs and
  page titles. Enum labels moved out of `utils/format.ts` into `common.*` keys.
- Validation and store errors return `{ code, values }` messages instead of English strings.
- RTL: ~50 directional classes converted to logical ones, arrows flipped, mirrored blob corners and drawer
  animation, `<bdi>` / `dir="auto"` for phone numbers, addresses and seed text.
- Arabic font stack (Snaga Arabic if present → Noto Sans Arabic → Nunito) with Arabic-specific line-height and no
  letter-spacing.

### Decisions

| Decision | Reason |
|---|---|
| Small custom i18n layer instead of react-i18next | Two languages and simple lookups; typed keys catch mistakes at build time; no dependency |
| Logic returns message codes | Keeps `logic.ts` pure and language-neutral; tests assert codes, not wording |
| Arabic dictionary lazy-loaded | Bundling it pushed the main chunk back over 500 kB, undoing the Session 1 fix |
| Key-parity test compares keys with plural suffixes removed | Arabic needs six plural forms where English needs two; "same keys" is checked on the base keys |
| Native date inputs kept | Their placeholder comes from the browser locale; replacing them would be a redesign |
| Footer edit in the working tree was stashed, not committed | It replaced the honest "all data is fictional" notice, which this task requires to keep |

### Problems found and how they were fixed

| Problem | How it was found | Fix |
|---|---|---|
| Multi-line replacements silently missed | Script reported missing patterns | Files use CRLF; the edit helper normalises line endings |
| Language toggle visible and header overflowing at 360px | Headless Chrome screenshot | Display class was set by both the component and the caller; caller now owns it |
| Avatar initials showed `)S` in RTL | Screenshot | Pre-existing: initials took "(" from "Sara (demo)"; now only words starting with a letter |
| English seed sentences with punctuation on the wrong side | Screenshot of a clinic page | `dir="auto"` on seed/user text, `<bdi>` on addresses |
| Home page crashed in tests | New language test was the first to render `/` | jsdom lacks `ResizeObserver` and SVG path geometry; stubbed in `tests/setup.ts` |
| Fallback test used the real `ar.json` | Test failure | Setup had already imported the core; the test now resets modules before importing |

### Verification

- `npm run check` (lint, typecheck, 71/71 tests, build) passed on 2026-12-03.
- Headless Chrome screenshots in Arabic at 1280px and 360px: home, find a stay, compare dialog, filter drawer,
  facility and clinic pages, vets list with demo map, reservation form with error summary, listing form with
  errors, auth dialog and style guide.
- Not done: review of the Arabic wording by a native speaker (listed in the pull request), screen-reader testing in Arabic.
