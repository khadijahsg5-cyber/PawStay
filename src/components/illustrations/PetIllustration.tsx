import type { PetAvatar } from '@/types/models';
import { FEATURES, getCoat, type CoatTones } from './palette';

/**
 * Parametric, original pet illustration.
 *
 * Style rules (see docs/design-system.md):
 *  - Flat fills, no outlines on bodies; ink is only used for facial features.
 *  - Big head (~45% of height), small sitting body, front-facing.
 *  - Two-tone fur (base + shade) with a light muzzle/chest.
 *  - Coral nose and blush cheeks on every character.
 *
 * Animation hooks (CSS classes in styles/illustrations.css):
 *  - `.ill-tail`  sways
 *  - `.ill-eyes`  blink
 *  - `.ill-ear-l` twitches
 * Animations only run when `animated` is true and are disabled under
 * prefers-reduced-motion.
 */
export interface PetIllustrationProps {
  avatar: PetAvatar;
  /** Accessible description, e.g. "Illustration of Luna, a ginger tabby cat". Empty = decorative. */
  label?: string;
  animated?: boolean;
  className?: string;
}

export function PetIllustration({ avatar, label = '', animated = false, className }: PetIllustrationProps) {
  const coat = getCoat(avatar.coat);
  const decorative = label === '';

  return (
    <svg
      viewBox="0 0 120 120"
      className={`${animated ? 'ill-animated' : ''} ${className ?? ''}`}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
    >
      <Tail coat={coat} species={avatar.species} />
      <Body coat={coat} avatar={avatar} />
      {avatar.species === 'cat' ? <CatHead coat={coat} avatar={avatar} /> : <DogHead coat={coat} avatar={avatar} />}
    </svg>
  );
}

// ---------------------------------------------------------------------------

interface PartProps {
  coat: CoatTones;
  avatar: PetAvatar;
}

function Tail({ coat, species }: { coat: CoatTones; species: PetAvatar['species'] }) {
  const d = species === 'cat' ? 'M80 104 C102 106 108 86 99 74 C96 70 92 72 93 76' : 'M82 100 C94 98 100 90 101 80';
  return (
    <g className="ill-tail" style={{ transformOrigin: '80px 104px' }}>
      <path d={d} fill="none" stroke={coat.base} strokeWidth="9" strokeLinecap="round" />
      {species === 'cat' && (
        <path d="M99 74 C96 70 92 72 93 76" fill="none" stroke={coat.shade} strokeWidth="9" strokeLinecap="round" />
      )}
    </g>
  );
}

function Body({ coat, avatar }: PartProps) {
  const pointed = avatar.pattern === 'pointed';
  return (
    <g>
      <path d="M34 110 C30 86 40 68 60 68 C80 68 90 86 86 110 Z" fill={coat.base} />
      {avatar.pattern === 'patched' && coat.patch && (
        <path d="M66 72 C80 72 88 88 86 104 C78 100 70 90 66 72 Z" fill={coat.patch} />
      )}
      {avatar.pattern === 'tabby' && (
        <g stroke={coat.shade} strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M37 88 q6 1 9 -3" />
          <path d="M36 98 q6 1 9 -3" />
          <path d="M83 88 q-6 1 -9 -3" />
          <path d="M84 98 q-6 1 -9 -3" />
        </g>
      )}
      <ellipse cx="60" cy="94" rx="13" ry="15" fill={coat.light} />
      <ellipse cx="50" cy="110" rx="8.5" ry="5" fill={pointed ? coat.shade : coat.light} />
      <ellipse cx="70" cy="110" rx="8.5" ry="5" fill={pointed ? coat.shade : coat.light} />
    </g>
  );
}

function CatHead({ coat, avatar }: PartProps) {
  const pointed = avatar.pattern === 'pointed';
  const earColor = pointed ? coat.shade : coat.base;
  return (
    <g>
      {/* Ears */}
      <g className="ill-ear-l" style={{ transformOrigin: '42px 36px' }}>
        <path d="M33 42 L35 15 L54 31 Z" fill={earColor} strokeLinejoin="round" />
        <path d="M37.5 36 L38.5 21 L48 30 Z" fill={FEATURES.innerEar} />
      </g>
      <path d="M87 42 L85 15 L66 31 Z" fill={earColor} strokeLinejoin="round" />
      <path d="M82.5 36 L81.5 21 L72 30 Z" fill={FEATURES.innerEar} />

      {/* Head */}
      <ellipse cx="60" cy="52" rx="31" ry="25" fill={coat.base} />
      {avatar.pattern === 'patched' && coat.patch && (
        <path d="M60 28 C74 27 88 36 90 50 C80 50 68 44 60 28 Z" fill={coat.patch} />
      )}
      {avatar.pattern === 'tabby' && (
        <g stroke={coat.shade} strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M53 30 l2 7" />
          <path d="M60 28.5 v8" />
          <path d="M67 30 l-2 7" />
          <path d="M30.5 50 h6" />
          <path d="M89.5 50 h-6" />
        </g>
      )}
      {/* Muzzle */}
      <ellipse cx="60" cy="62" rx="13" ry="9" fill={pointed ? coat.shade : coat.light} />

      <Eyes mood={avatar.mood} />
      <Cheeks />
      {/* Nose & mouth */}
      <path d="M56.8 57.5 H63.2 L60 61 Z" fill={FEATURES.nose} strokeLinejoin="round" />
      <path
        d="M60 61 Q58 65 54.5 63.5 M60 61 Q62 65 65.5 63.5"
        fill="none"
        stroke={FEATURES.ink}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Whiskers */}
      <g stroke={FEATURES.ink} strokeWidth="1.2" strokeLinecap="round" opacity="0.45">
        <path d="M44 61 l-12 -2 M44 64 l-11 2" />
        <path d="M76 61 l12 -2 M76 64 l11 2" />
      </g>
    </g>
  );
}

function DogHead({ coat, avatar }: PartProps) {
  return (
    <g>
      {/* Head */}
      <ellipse cx="60" cy="50" rx="29" ry="26" fill={coat.base} />
      {avatar.pattern === 'patched' && <ellipse cx="72" cy="44" rx="10" ry="11" fill={coat.shade} />}
      {/* Floppy ears */}
      <g className="ill-ear-l" style={{ transformOrigin: '36px 34px' }}>
        <path d="M36 30 C24 30 20 48 24 62 C27 70 36 64 38 54 Z" fill={coat.shade} />
      </g>
      <path d="M84 30 C96 30 100 48 96 62 C93 70 84 64 82 54 Z" fill={coat.shade} />
      {/* Muzzle */}
      <ellipse cx="60" cy="62" rx="15" ry="11" fill={coat.light} />
      <Eyes mood={avatar.mood} />
      <Cheeks />
      <ellipse cx="60" cy="57" rx="5.5" ry="3.8" fill={FEATURES.ink} />
      <path d="M60 61 v3 M60 64 Q56 68 52 65 M60 64 Q64 68 68 65" fill="none" stroke={FEATURES.ink} strokeWidth="1.7" strokeLinecap="round" />
      {(avatar.mood === 'playful' || avatar.mood === 'content') && (
        <path d="M56.5 66.5 h7 v4 a3.5 3.5 0 0 1 -7 0 Z" fill={FEATURES.tongue} />
      )}
    </g>
  );
}

function Cheeks() {
  return (
    <g fill={FEATURES.cheek} opacity="0.65">
      <ellipse cx="41" cy="60" rx="4.5" ry="3" />
      <ellipse cx="79" cy="60" rx="4.5" ry="3" />
    </g>
  );
}

function Eyes({ mood }: { mood: PetAvatar['mood'] }) {
  const stroke = { fill: 'none', stroke: FEATURES.ink, strokeWidth: 2.6, strokeLinecap: 'round' as const };

  switch (mood) {
    case 'content':
      return <path d="M43 50 Q48.5 44.5 54 50 M66 50 Q71.5 44.5 77 50" {...stroke} />;
    case 'sleepy':
      return <path d="M43 49 Q48.5 54 54 49 M66 49 Q71.5 54 77 49" {...stroke} />;
    case 'grumpy':
      // Half-lidded yellow eyes - a nod to the unimpressed cat personality.
      return (
        <g>
          <path d="M42.5 48 A6.5 6.5 0 0 0 55.5 48 Z" fill={FEATURES.grumpyEye} />
          <path d="M64.5 48 A6.5 6.5 0 0 0 77.5 48 Z" fill={FEATURES.grumpyEye} />
          <g className="ill-eyes" style={{ transformOrigin: '60px 50px' }}>
            <circle cx="49" cy="50.5" r="2.4" fill={FEATURES.ink} />
            <circle cx="71" cy="50.5" r="2.4" fill={FEATURES.ink} />
          </g>
          <path d="M41.5 48 H56.5 M63.5 48 H78.5" {...stroke} strokeWidth={2.8} />
          <path d="M43 43 l9 2.5 M77 43 l-9 2.5" {...stroke} strokeWidth={2} />
        </g>
      );
    case 'playful':
      return (
        <g>
          <path d="M43 50 Q48.5 44.5 54 50" {...stroke} />
          <g className="ill-eyes" style={{ transformOrigin: '71.5px 48px' }}>
            <circle cx="71.5" cy="48" r="5" fill={FEATURES.ink} />
            <circle cx="73.2" cy="46.2" r="1.6" fill="#fff" />
          </g>
        </g>
      );
    case 'curious':
    default:
      return (
        <g className="ill-eyes" style={{ transformOrigin: '60px 48px' }}>
          <circle cx="48.5" cy="48" r="5" fill={FEATURES.ink} />
          <circle cx="71.5" cy="48" r="5" fill={FEATURES.ink} />
          <circle cx="50.2" cy="46.2" r="1.6" fill="#fff" />
          <circle cx="73.2" cy="46.2" r="1.6" fill="#fff" />
        </g>
      );
  }
}
