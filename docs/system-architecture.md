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

## Persistence

`src/services/storage.ts` wraps LocalStorage with namespaced, versioned keys
(`pawstay:v1:<name>`), safe JSON parsing (corrupted data falls back to defaults) and a demo reset
that removes only PawStay keys. **LocalStorage is a prototype mechanism, not a secure database.**

## Key technology decisions

| Decision | Why |
|---|---|
| Vite + React 19 + TypeScript | Fast dev loop, strict typing makes the models self-documenting |
| Tailwind CSS v4 with `@theme` tokens | Design tokens live in one CSS file; utilities keep components small |
| React Router (data router) | Standard, supports nested layouts |
| React context, no Redux | App state is small; context + pure functions is easier to explain |
| `motion` library (planned for homepage) | Scroll-linked animation with built-in reduced-motion support; CSS keyframes for simple idle loops |
| Parametric SVG illustrations in React | One character drawn once, varied by data → consistent style, no image files |
| Vitest + Testing Library | Same config as Vite; tests run in jsdom |
| TypeScript pinned to 6.0 | typescript-eslint does not yet support TypeScript 7 |
