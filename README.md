# PawStay

**A cozy place to find your pet's next stay.** PawStay is an interactive frontend prototype that helps pet owners in
Jeddah, Saudi Arabia compare cat-friendly boarding facilities, adopt or rehome pets, and discover veterinary clinics,
all in one place.

> **Prototype notice:** every business, person, rating and review in PawStay is fictional. There is no backend, no real
> authentication and no payment processing. Demo activity is stored only in your browser's LocalStorage.

Built for **BSCS 3365 Software Engineering** and **BSCS 3345 Human-Computer Interaction**.

## The problem

Boarding information in Jeddah is scattered across WhatsApp, Instagram, phone calls and word of mouth. Every facility
has its own prices, room types, accepted animals, feeding rules, vaccination requirements and behavioral assessments,
which makes fair comparison slow. Adoption and vet discovery suffer from the same fragmentation.

## The solution

One organized, accessible site with three business functions:

| ID | Function | Highlights |
|---|---|---|
| **BF-01** | Pet Boarding Discovery and Reservation *(primary)* | Filters for district, dates, species, price, availability, rating, accommodation, feeding, socialising and requirements · side-by-side comparison of up to 3 facilities · detailed profiles with each facility's own house rules · a reservation **request** flow with eligibility checks, requirement acknowledgements and simulated vaccination-record upload |
| **BF-02** | Community Adoption and Rehoming | Searchable, filterable adoption board · detailed pet profiles · favourites · adoption inquiries · create / edit / remove listings · mark as pending or adopted |
| **BF-03** | Veterinary Clinic Discovery and Review Management | Filters for services, species, district, emergency care and "open now" (Jeddah time) · illustrated demo map · clearly labelled *simulated* Google ratings · create / edit / delete your own PawStay reviews |

Supporting functions: simulated email and "Google (demo)" sign-in, a ready-made demo account, profile and pet
management, saved items, personal stay requests, listings, inquiries and reviews, and a one-click demo reset.

PawStay never takes payments. A submitted reservation is always shown as **"Request sent · awaiting facility"**, never
as a confirmed booking.

**English and Arabic.** A language switch in the header ("العربية" / "English") changes all interface text to warm,
friendly Arabic and mirrors the layout right-to-left. The choice is remembered in the browser. The fictional seed data
(facility, clinic and pet names, descriptions and reviews) stays in English, as does anything users type.

## Design

- Original flat-vector illustration system: every pet is drawn by one parametric SVG component (coat, pattern, mood,
  species), so avatars stay consistent. No photos, stock images or emoji illustrations.
- Signature homepage animation: as you scroll, a thread of yarn unrolls down the page while a ginger cat chases the
  ball. It sits behind the content, never blocks interaction, and becomes a still picture under
  `prefers-reduced-motion`.
- Blush / cream / charcoal / coral palette with measured WCAG AA text contrast; Fredoka + Nunito type.
- Original logo: a cat head that doubles as a little house, with a coral tail.

See [docs/design-system.md](docs/design-system.md) and the live style guide at `/styleguide`.

## Screenshots

Screenshots are not committed yet. Run the app locally (below) to explore it.

## Tech stack

React 19 · TypeScript 6 · Vite 8 · Tailwind CSS 4 · React Router 8 · Motion (scroll animation) · Lucide icons ·
Vitest 5 + Testing Library · LocalStorage (prototype persistence) · GitHub Actions CI

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

**Try it quickly:** click **Sign in → Use demo account**. "Sara (demo)" comes with a cat called Mishmish, so you
can go straight to *Find a Stay → a facility → Request a stay*.

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run all tests once |
| `npm run test:watch` | Tests in watch mode |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run check` | Lint, typecheck, test and build in order (same as CI) |

## Testing

60 automated tests in 8 files cover the business rules (filtering, accepted species, date validation, reservation
eligibility, listing create/edit/adopt, clinic filtering and opening hours, review create/edit/delete, saved items,
LocalStorage persistence). They also include three end-to-end user flows that run in jsdom: request a stay, manage a
clinic review, and publish then adopt a listing. See [docs/testing.md](docs/testing.md).

## Architecture

```
src/
  app/            router (lazy-loaded pages) and central route map
  components/     ui kit, layout, brand (logo), illustrations
  context/        AppStore (single client-side store) and toasts
  data/           fictional seed data (facilities, clinics, listings, reviews)
  features/
    boarding/     BF-01 logic + components
    adoption/     BF-02 logic + components
    veterinary/   BF-03 logic
    reviews/      shared review logic + UI
    account/      auth dialog, pets, saved items
    home/         yarn scroll animation
  hooks/          usePersistentState
  pages/          route-level composition
  services/       LocalStorage wrapper, id generation
  styles/         design tokens and animations
  tests/          setup, fixtures, end-to-end flows
  types/          domain models
```

**Pages compose, features decide, logic computes, services persist.** All business rules are pure functions in
`features/*/logic.ts` and reference IDs from [docs/business-rules.md](docs/business-rules.md).

## Data simulation

Seed data in `src/data` is fictional but set in real Jeddah districts. Phone numbers use an obviously fake `000`
pattern, and addresses are marked "(fictional)". Facility occupancy is generated relative to today's date, so the
availability filter always has something to show. Records you create are saved under `pawstay:v1:*` keys in
LocalStorage and merged with the seed data. **LocalStorage is a prototype mechanism, not a secure database.** No
passwords are ever stored. Use **Reset demo data** in the footer to clear everything.

## Accessibility

Native `<dialog>` modals (focus trap, Escape, focus return) · visible focus rings · skip link · labelled form controls
with linked error messages · error summaries that receive focus · `aria-live` result counts and toasts · keyboard-
operable custom controls (radio groups, chips, ratings) · measured colour contrast · `prefers-reduced-motion` support ·
responsive layouts down to 360px.

## Limitations

- No real backend, authentication, messaging or payments. Inquiries and requests are stored locally only.
- Facility confirmations are simulated with a "Demo only" button in *Account → Stay requests*.
- The map is an illustration, not a real map. Google ratings are invented and labelled as such.
- Data does not sync between browsers or devices.
- No automated end-to-end tests in a real browser yet. Visual checks were made from headless Chrome screenshots.

## Future improvements

Real backend and auth · messaging between owners and facilities · facility-side request management · real maps ·
browser end-to-end tests (Playwright) · usability study findings · translating the seed data into Arabic.

Arabic localisation with RTL layout is implemented (see *Translations*); the fictional seed data stays English.

## Translations

All interface text lives in two files with the same keys: `src/i18n/en.json` and `src/i18n/ar.json`.

**To change Arabic text, edit src/i18n/ar.json (change the text, keep the keys).**

- Keep `{{placeholders}}` such as `{{name}}` or `{{count}}` exactly as they are; they are filled in by the app.
- Counted phrases have plural forms: `_zero`, `_one`, `_two`, `_few` (3-10), `_many` (11-99) and `_other`.
- `<strong>…</strong>` marks bold words.
- If a key is missing from `ar.json`, the English text is shown instead. `npm test` checks that both files have the same keys.

## Documentation

[Product specification](docs/product-specification.md) · [Business rules](docs/business-rules.md) ·
[System architecture](docs/system-architecture.md) · [Data models](docs/data-models.md) ·
[User flows](docs/user-flows.md) · [Design system](docs/design-system.md) · [Testing](docs/testing.md) ·
[AI development log](docs/ai-development-log.md)
