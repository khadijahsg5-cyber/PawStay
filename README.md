# PawStay

**A cozy place to find your pet's next stay.** PawStay is an interactive frontend prototype that helps
pet owners in Jeddah, Saudi Arabia compare cat-friendly boarding facilities, adopt or rehome pets, and
discover veterinary clinics, all in one place.

> **Prototype notice:** every business, person, rating and review in PawStay is fictional. There is no
> backend, no real authentication and no payment processing. Demo data is stored in your browser's
> LocalStorage.

Built for BSCS 3365 Software Engineering and BSCS 3345 Human-Computer Interaction.

## Status

🚧 **In development.** This is Phase 1 of 6: project foundation, design system, logo, illustration
system, domain models and specifications. Feature progress is tracked in
[docs/product-specification.md](docs/product-specification.md).

## Business functions

| ID | Function |
|---|---|
| BF-01 | Pet Boarding Discovery and Reservation (primary) |
| BF-02 | Community Adoption and Rehoming |
| BF-03 | Veterinary Clinic Discovery and Review Management |

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · Vitest + Testing Library · Lucide icons ·
Motion · LocalStorage (prototype persistence)

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run tests once |
| `npm run lint` | Lint the code |
| `npm run typecheck` | Type-check without emitting |
| `npm run build` | Production build to `dist/` |
| `npm run check` | Lint, type-check, test and build |

Visit `/styleguide` to see the design tokens and illustration cast.

## Documentation

- [Product specification](docs/product-specification.md)
- [Business rules](docs/business-rules.md)
- [System architecture](docs/system-architecture.md)
- [Data models](docs/data-models.md)
- [User flows](docs/user-flows.md)
- [Design system](docs/design-system.md)
- [Testing](docs/testing.md)
- [AI development log](docs/ai-development-log.md)
