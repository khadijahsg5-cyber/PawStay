# PawStay - System Architecture

## Overview

PawStay is a **single-page application** (React + TypeScript, built by Vite). There is no backend:
fictional seed data ships with the app, and the user's own demo actions are persisted to the browser's
**LocalStorage**.

```
 Browser
 ┌───────────────────────────────────────────────────────────────┐
 │  Pages (routes)  ──uses──▶  Feature components  ──▶  UI kit    │
 │        │                         │                            │
 │        ▼                         ▼                            │
 │   React context (session, data store)  ◀──  hooks             │
 │        │                                                      │
 │        ▼                                                      │
 │   Business logic (pure functions: filtering, validation,      │
 │   eligibility, ratings)            ◀── unit tests (Vitest)    │
 │        │                                                      │
 │        ▼                                                      │
 │   services/storage.ts  ──▶  window.localStorage               │
 │   data/*.ts (fictional seed)                                  │
 └───────────────────────────────────────────────────────────────┘
```

## Layers

| Layer | Folder | Responsibility |
|---|---|---|
| Types | `src/types` | Domain models shared by everything (see data-models.md) |
| Seed data | `src/data` | Fictional facilities, clinics, listings, reviews |
| Business logic | `src/features/*/logic`, `src/utils` | Pure, framework-free functions. Easy to unit-test and explain |
| Services | `src/services` | Side-effects: LocalStorage persistence, ids, clock |
| State | `src/context` | React context providers (session + data store) |
| UI kit | `src/components/ui` | Buttons, dialogs, inputs, chips - no business knowledge |
| Brand & illustrations | `src/components/brand`, `src/components/illustrations` | Logo and original SVG illustration system |
| Layout | `src/components/layout` | Header, footer, page shell |
| Features | `src/features/{boarding,adoption,veterinary,account}` | Feature-specific components + logic |
| Pages | `src/pages` | Route-level composition only |
| App | `src/app` | Router and route map (`paths.ts`) |
| Translations | `src/i18n` | `en.json` / `ar.json`, the translation core and the `useI18n` hook |

**Rule of thumb:** pages compose, features decide, logic computes, services persist.

## Routes

| Route | Page | BF |
|---|---|---|
| `/` | Home (scroll-driven yarn story) | - |
| `/stays` | Boarding discovery (filters, compare) | BF-01 |
| `/stays/:facilityId` | Facility profile | BF-01 |
| `/stays/:facilityId/reserve` | Reservation request flow | BF-01 |
| `/adopt` | Adoption discovery | BF-02 |
| `/adopt/new` | Create listing | BF-02 |
| `/adopt/:listingId` | Listing details | BF-02 |
| `/adopt/:listingId/edit` | Edit listing | BF-02 |
| `/vets` | Clinic discovery | BF-03 |
| `/vets/:clinicId` | Clinic profile + reviews | BF-03 |
| `/saved` | Saved facilities, listings, clinics | SF-03 |
| `/account/:section` | profile, pets, reservations, listings, reviews | SF-02/04 |
| `/styleguide` | Living style guide (not in main nav) | - |
| `*` | Not found | - |

**Modals / drawers instead of routes:** sign-in & registration, date selection, pet create/edit,
facility requirements, advanced filters (drawer on mobile), adoption inquiry, write/edit review,
confirmation dialogs. Modals never open other modals.

## State management

`src/context/AppStore.tsx` is the only place where application data is read and written.

- Each collection (users, session, pets, reservations, listings, inquiries, reviews, saved) is a
  `usePersistentState` slice, which is React state mirrored to LocalStorage.
- Seed listings and reviews are merged with user-created ones when read. Seed data is never written, so a code
  update to the fictional data is picked up automatically.
- Store actions call the pure functions in `features/*/logic.ts` (validation, ownership checks, status
  transitions) and return `{ ok: true }` or `{ ok: false, error }`. Components show the error and never re-implement
  rules.
- `AuthProvider` (`features/account/AuthDialog.tsx`) owns the sign-in modal. `requireAuth(reason, then)` lets any
  button ask for sign-in first and then continue the original action.
- `ToastProvider` shows short `aria-live` status messages.

## Signature animation

`features/home/YarnTrail.tsx` draws one SVG path down the homepage. On every scroll event it finds the point on the
path about 55% down the viewport (binary search over pre-sampled points), shows the path only up to there
(`stroke-dasharray`), puts the yarn ball at the tip (rotated by distance travelled) and the cat about 110px behind it,
facing the direction of travel. Motion values update the DOM directly without React re-renders. The layer sits behind
the page content, so it cannot cover text or controls. It is lazy-loaded so the page is readable before the motion
library arrives. With `prefers-reduced-motion` the full thread is shown and nothing moves.

## Internationalisation (English / Arabic)

PawStay uses a small typed translation layer in `src/i18n` instead of an i18n library: the app needs two languages,
plain string lookup, plurals and interpolation, which fit in about 150 lines.

| Piece | Role |
|---|---|
| `en.json`, `ar.json` | All UI text, same keys, grouped by area (`nav`, `home`, `stays`, `facility`, `reserve`, `adopt`, `listing`, `vets`, `account`, `saved`, `common`, `errors`) |
| `core.ts` | `translate(key, values)`, plural selection with `Intl.PluralRules` (`_zero … _other`), English fallback, the current-language store, `<html lang dir>` and `document.title` |
| `messages.ts` | `Message = { code, values }`: what pure logic returns instead of English sentences |
| `index.tsx` | `useI18n()` → `{ t, tm, lang, dir, setLanguage }`, and `<Trans>` for strings containing `<strong>` |

- **Typed keys.** `TKey` is derived from `en.json`, so a wrong or missing key fails `npm run typecheck`.
- **Logic stays pure.** Validation in `features/*/logic.ts` returns message codes (e.g. `msg('minNights', { count: 2 })`);
  only `import type`/a tiny `msg()` helper are used there, never React or the dictionaries. The UI calls `tm(message)`.
  Values that depend on the language are passed as `{ age }`, `{ term }` or `{ list }` and formatted at display time.
- **State.** The language is a tiny external store read with `useSyncExternalStore`, persisted with the existing
  storage service as `pawstay:v1:language` (default English). A demo reset keeps the language. Because it is a module
  store, even the error page (rendered outside the providers) is translated.
- **Loading.** English is bundled. `ar.json` is a separate chunk loaded on demand; `main.tsx` awaits
  `loadStoredLanguage()` before the first render, so Arabic visitors never see an English flash.
- **Formatting.** `formatDate`, `formatDateTime`, `formatSar`, `formatAge` and `formatList` use the current language.
  Arabic uses `ar-SA-u-ca-gregory-nu-latn`: Gregorian calendar, 0-9 digits.
- **Not translated:** seed data in `src/data` (names, descriptions, reviews, districts) and anything users type.
  Temperament tags from the fixed vocabulary are stored in English and translated on display.

## Performance

Every page except Home is code-split with React Router's `lazy` routes. The yarn animation is lazy-loaded inside Home.
Production build (2026-12-02): main chunk 439 kB (137 kB gzip), YarnTrail chunk 149 kB (51 kB gzip), page chunks
4-15 kB each. After adding Arabic (2026-12-03): main chunk 473 kB (147 kB gzip, includes the English dictionary);
the Arabic dictionary is a separate 49 kB (15 kB gzip) chunk loaded only for Arabic visitors.

## Persistence

`src/services/storage.ts` wraps LocalStorage with namespaced, versioned keys
(`pawstay:v1:<name>`, including `pawstay:v1:language`), safe JSON parsing (corrupted data falls back to defaults) and a demo reset
that removes only PawStay keys. **LocalStorage is a prototype mechanism, not a secure database.**

## Key technology decisions

| Decision | Why |
|---|---|
| Vite + React 19 + TypeScript | Fast dev loop, strict typing makes the models self-documenting |
| Tailwind CSS v4 with `@theme` tokens | Design tokens live in one CSS file; utilities keep components small |
| React Router (data router) | Standard, supports nested layouts |
| React context, no Redux | App state is small; context + pure functions is easier to explain |
| `motion` library (homepage only, lazy-loaded) | Scroll-linked animation with built-in reduced-motion support; CSS keyframes handle the simple idle loops |
| Native `<dialog>` for modals | Built-in focus trapping, Escape handling and inert background with no extra library |
| Single-page reservation form instead of a multi-page wizard | Fewer page transitions; every step stays visible for review; one error summary |
| Parametric SVG illustrations in React | One character drawn once, varied by data → consistent style, no image files |
| Vitest + Testing Library | Same config as Vite; tests run in jsdom |
| TypeScript pinned to 6.0 | typescript-eslint does not yet support TypeScript 7 |
