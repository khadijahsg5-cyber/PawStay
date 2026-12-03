# PawStay - Design System

Tokens live in [`src/styles/index.css`](../src/styles/index.css) (`@theme`). A live preview is at
`/styleguide` when running the app.

## References and originality

Two reference boards were reviewed locally (not committed - no publication rights):

1. A pet-care app board whose logo hides an animal silhouette inside a letterform. **Taken as an
   idea only:** a mark where shelter and animal are the same shape.
2. A login-flow board with blush backgrounds, charcoal slab buttons, lowercase "hi human." headings
   and characterful flat cats. **Taken as mood:** palette family, lowercase playful voice, sulky cat
   personality, dark slab buttons with one squared corner.

Nothing is traced or copied. PawStay's mark, characters and layouts are drawn from scratch.

## Logo

`src/components/brand/LogoMark.tsx` - a cat head whose ears form the roof of a house. Sleepy eyes,
coral nose, a doorway cut into the chin, and a coral tail curling up beside the house. The wordmark is
lowercase `pawstay.` in Fredoka with a coral full stop. The tail wags on hover (motion-safe).

## Color

| Token | Hex | Use |
|---|---|---|
| cream | `#fff8f1` | Page background |
| blush-100 / 200 / 300 | `#f7e3df` / `#efcfca` / `#e4b3ac` | Sections, cards, chips |
| ink-900 / 700 / 500 | `#262836` / `#444759` / `#6b6e80` | Text, slab buttons |
| coral-500 | `#f0677a` | Primary actions, accents |
| coral-700 | `#b5354b` | Coral **text**, focus ring |
| mint-400 / 700 | `#8fcfc2` / `#2f6f66` | Yarn, "dog-friendly", success-ish accents |
| ginger, butter, lilac | | Illustration and category accents |

### Measured contrast (WCAG 2.2)

| Pair | Ratio | Result |
|---|---|---|
| ink-900 on coral-500 (primary button) | 4.81 | AA |
| white on coral-500 | 3.03 | **Fails** - never use white text on coral |
| coral-700 on cream | 5.58 | AA |
| coral-700 on blush-100 | 4.76 | AA |
| mint-700 on cream | 5.56 | AA |
| ink-500 on cream (muted text, placeholders) | 4.79 | AA |
| ink-500 on blush-100 | 4.08 | **Fails** - use ink-700 for muted text on blush |
| ink-700 on blush-100 | 7.42 | AA |
| cream on ink-900 | 13.86 | AAA |
| danger-700 on cream | 6.72 | AA |

## Typography

- **Fredoka** (variable) - display and headings. Section headings use the lowercase playful style
  with a coral full stop (`.heading-playful`).
- **Nunito** (variable) - body and UI text.
- **Arabic** (`<html lang="ar">`): `--font-display` and `--font-body` both switch to `--font-arabic`:
  `"Snaga Arabic"` → `"Noto Sans Arabic Variable"` (bundled via `@fontsource-variable/noto-sans-arabic`,
  `font-display: swap`) → Nunito → sans-serif. Noto's file only covers Arabic code points, so it is only
  downloaded when Arabic text is on screen, and Latin words inside Arabic text (brand name, seed data) stay in Nunito.
  - *Snaga Arabic* is not bundled because no font files were provided. To use it, add the files to `public/fonts/`
    and an `@font-face { font-family: 'Snaga Arabic'; src: url('/fonts/…woff2') format('woff2'); font-display: swap; }`
    to `src/styles/index.css`; the stack picks it up automatically.
  - Arabic headings use line-height 1.35 (body 1.7) because Arabic dots and descenders need more room than
    Fredoka's tight 1.1, and letter-spacing is forced to `normal` (tracking breaks the joins between Arabic letters).
    These rules live outside Tailwind's layers so they also beat utilities such as `leading-[1.02]` or `tracking-wide`.
  - `.heading-playful` lowercasing has no effect in Arabic; the coral full stop stays, and question headings use the
    Arabic question mark (؟) via `common.questionMark`.

## Shape & elevation

Shapes vary on purpose: pills for actions, a "blob" radius with one tight corner for feature panels,
"ticket" radius for reservation summaries, plain rectangles for dense data. One soft ink-tinted
shadow plus an offset "sticker" shadow for playful highlights. No glassmorphism, no gradients as
decoration.

## Illustration system

`src/components/illustrations/PetIllustration.tsx` draws every pet from data
(`species`, `coat`, `pattern`, `mood`).

Rules:
- Flat fills, no body outlines; ink only for eyes, mouth, whiskers.
- Front-facing sitting pose, head ≈ 45% of height, consistent 120×120 canvas.
- Three tones per coat (base / shade / light) from `palette.ts`.
- Every character has the coral nose and blush cheeks.
- Moods: content, sleepy, curious, grumpy (half-lidded yellow eyes), playful (wink).
- Idle motion (tail sway, blink, ear twitch) only when `animated`, disabled under reduced motion.

Scenes in `src/components/illustrations/scenes.tsx` reuse these characters and the palette:

| Scene | Used for |
|---|---|
| `SideCat` + `YarnBall` | Homepage scroll chase (legs swing only while scrolling) |
| `SleepingCat` | Footer and the end of the homepage thread (breathing, drifting "z"s) |
| `CatInBox` | Every empty state, with a different coat and mood per context |
| `FacilityScene` | Facility headers and thumbnails, varied by `sceneKey` (condo, lounge, suite, yard, garden, playroom, home) |
| `ClinicScene` | Clinic profile header (a pulsing "24" badge for 24-hour clinics) |
| `DemoMap` | Illustrated, not-to-scale Jeddah map with clickable pins (labelled as a demo) |
| Envelope + happy pet | Reservation confirmation |
| Grumpy tuxedo cat | Error page ("someone knocked something over.") |
| Curious black cat | 404 page ("this page wandered off.") |
| Paw prints | Loading indicator and rating display |

## Right-to-left (Arabic)

The layout is not redesigned for Arabic; it is mirrored.

- Spacing and position use **logical Tailwind classes** (`ms-/me-`, `ps-/pe-`, `start-/end-`, `text-start/end`,
  `rounded-s/e`, `border-s/e`) so they flip automatically with `dir="rtl"`.
- Back/next arrows flip with `rtl:-scale-x-100`. The logo, pet illustrations, paw ratings, the demo map and the
  homepage yarn animation are **not** mirrored (the map is geography, the yarn layer is positioned in pixels).
- Shapes with one squared corner (`--radius-blob`, `.btn-ink`, hero panels) move that corner to the other side.
- The filter drawer opens from the left in RTL.
- Phone numbers, addresses and e-mail addresses are isolated with `<bdi>` / `dir="ltr"`; seed data and user-written
  text use `dir="auto"` so English sentences keep their punctuation in the right place inside Arabic pages.

## Arabic voice

PawStay in Arabic should feel like a warm community of pet owners in Jeddah, a space that speaks to the pet lover
in you, not a formal or machine translation.

- Friendly, simple Modern Standard Arabic that Saudi users find natural. Light warmth is welcome; avoid heavy
  dialect and stiff official wording.
- Speak to the user directly and kindly, as one pet parent to another ("قطّتك", "رفيقك الصغير", "عائلة PawStay").
- Rewrite, don't translate word for word. Examples:
  - Hero: "مجتمع لكل من يحب حيوانه الأليف — هنا تجد له إقامة دافئة، وبيتًا جديدًا، وطبيبًا يثق به."
  - Empty saved list: "لم تحفظ شيئًا بعد… تصفّح على راحتك، وكل ما يعجبك سيكون هنا."
  - Stay request sent: "وصل طلبك! بانتظار رد المكان، وسنبقيك على اطّلاع."
  - Adoption: "كل حيوان هنا ينتظر عائلة تحبه."
- Keep functional text clear: errors, form labels and requirements are short and precise. Save the warmth for
  headings, empty states, confirmations and intros.
- Never imply payments or confirmed bookings. A request is always "طلب" awaiting the facility.
- Keep the prototype / fictional-data notices honest and clear.
- Use proper plural forms (zero, one, two, few, many, other), Gregorian dates and 0-9 digits, and prices as "350 ر.س".

## Motion

- Purposeful and short; never blocks input.
- Continuous loops only on decorative characters, never on forms.
- `prefers-reduced-motion: reduce` disables all animation globally.
