/**
 * Coat colors for illustrated pets. Each coat has three tones:
 *   base  - main fur
 *   shade - stripes, patches, ear backs, tail tip
 *   light - muzzle, chest and paws
 * Keeping every animal on this one palette is what makes the illustration
 * system feel consistent across pages.
 */
export interface CoatTones {
  base: string;
  shade: string;
  light: string;
  /** Second patch color for calico / patched coats. */
  patch?: string;
}

export const COATS = {
  ginger: { base: '#e89a4f', shade: '#c9772f', light: '#fbe3c4' },
  cream: { base: '#f1d9bd', shade: '#d9b48c', light: '#fff4e6' },
  tuxedo: { base: '#2f3242', shade: '#1f2130', light: '#fff8f1' },
  smoke: { base: '#8d90a3', shade: '#6a6d82', light: '#e2e3ea' },
  midnight: { base: '#33354a', shade: '#22232f', light: '#5a5d72' },
  snow: { base: '#fbf4ec', shade: '#e3d6c8', light: '#ffffff' },
  calico: { base: '#fff1e0', shade: '#e89a4f', light: '#ffffff', patch: '#33354a' },
  cocoa: { base: '#a8714a', shade: '#7f5233', light: '#f1d9bd' },
} satisfies Record<string, CoatTones>;

export type CoatKey = keyof typeof COATS;

export function getCoat(key: string): CoatTones {
  return (COATS as Record<string, CoatTones>)[key] ?? COATS.ginger;
}

/** Shared feature colors (eyes, nose, outlines) so all characters match. */
export const FEATURES = {
  ink: '#262836',
  nose: '#f0677a',
  cheek: '#f9a3ad',
  innerEar: '#f5818f',
  grumpyEye: '#f4cf5d',
  tongue: '#f0677a',
} as const;
