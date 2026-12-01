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
