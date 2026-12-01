import type { SVGProps } from 'react';

/**
 * PawStay brand mark: a cat head that is also a little house.
 * - The ears form the roof line, the doorway is cut into the "chin",
 *   and the curled coral tail wraps the shelter.
 * - Colors come from CSS variables so the mark adapts to light/dark surfaces.
 */
export interface LogoMarkProps extends SVGProps<SVGSVGElement> {
  /** Accessible name. Pass an empty string when the mark is decorative. */
  title?: string;
  /** Color of the house/head body. */
  bodyColor?: string;
  /** Color of the doorway and eyes (should match the surface behind the logo). */
  cutoutColor?: string;
  /** Wag the tail on hover of the closest `.group` ancestor. */
  animated?: boolean;
}

export function LogoMark({
  title = 'PawStay',
  bodyColor = 'var(--color-ink-900)',
  cutoutColor = 'var(--color-cream)',
  animated = false,
  ...props
}: LogoMarkProps) {
  const decorative = title === '';
  return (
    <svg
      viewBox="0 0 72 64"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : title}
      {...props}
    >
      {/* Tail behind the body so it appears to curl around the house */}
      <path
        d="M51 56 C66 56 69 40 63 29 C61 25 56.5 26 57.5 30.5"
        fill="none"
        stroke="var(--color-coral-500)"
        strokeWidth="5"
        strokeLinecap="round"
        style={{ transformOrigin: '51px 56px' }}
        className={
          animated
            ? 'transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:rotate-[-12deg]'
            : undefined
        }
      />
      {/* Head + house silhouette with ears as the roof */}
      <path
        d="M10 58 V31 C10 23 13 17 18 13 L15 4 L26 9.5 C28 8.8 30 8.5 32 8.5 C34 8.5 36 8.8 38 9.5 L49 4 L46 13 C51 17 54 23 54 31 V58 Z"
        fill={bodyColor}
        stroke={bodyColor}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Inner ears */}
      <path d="M18.5 10 L18 14.5 L22 11.8 Z" fill="var(--color-coral-400)" />
      <path d="M45.5 10 L46 14.5 L42 11.8 Z" fill="var(--color-coral-400)" />
      {/* Sleepy eyes */}
      <path
        d="M19 29 Q23 33 27 29 M37 29 Q41 33 45 29"
        fill="none"
        stroke={cutoutColor}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Nose */}
      <path d="M29.8 35 H34.2 L32 37.6 Z" fill="var(--color-coral-400)" strokeLinejoin="round" />
      {/* Doorway */}
      <path d="M25 58.5 V48 A7 7 0 0 1 39 48 V58.5 Z" fill={cutoutColor} />
    </svg>
  );
}
