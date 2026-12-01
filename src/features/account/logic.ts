import type { Pet, SavedItem, SavedItemType, User } from '@/types/models';

/* Supporting functions: users, pets, saved items. Pure functions. */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface RegisterInput {
  fullName: string;
  email: string;
}

export function validateRegistration(input: RegisterInput, existing: User[]): Partial<Record<keyof RegisterInput, string>> {
  const e: Partial<Record<keyof RegisterInput, string>> = {};
  if (input.fullName.trim().length < 2) e.fullName = 'Tell us your name.';
  if (!EMAIL.test(input.email.trim())) e.email = 'Enter a valid email address.';
  else if (existing.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase()))
    e.email = 'An account with this email already exists. Sign in instead.';
  return e;
}

export function isValidEmail(email: string): boolean {
  return EMAIL.test(email.trim());
}

export type PetInput = Omit<Pet, 'id' | 'ownerId'>;

export function validatePet(input: PetInput): Partial<Record<keyof PetInput, string>> {
  const e: Partial<Record<keyof PetInput, string>> = {};
  if (!input.name.trim()) e.name = "Add your pet's name.";
  if (input.species !== 'cat' && input.species !== 'dog') e.species = 'Choose cat or dog.';
  if (!Number.isFinite(input.ageMonths) || input.ageMonths < 1 || input.ageMonths > 300) e.ageMonths = 'Enter an age between 1 month and 25 years.';
  if (input.weightKg !== undefined && (input.weightKg <= 0 || input.weightKg > 90)) e.weightKg = 'Enter a realistic weight in kg.';
  return e;
}

export function isSaved(saved: SavedItem[], userId: string | null, itemType: SavedItemType, itemId: string): boolean {
  return !!userId && saved.some((s) => s.userId === userId && s.itemType === itemType && s.itemId === itemId);
}

/** Add the item if missing, remove it if present. */
export function toggleSaved(
  saved: SavedItem[],
  params: { id: string; now: string; userId: string; itemType: SavedItemType; itemId: string },
): { saved: SavedItem[]; isNowSaved: boolean } {
  const exists = isSaved(saved, params.userId, params.itemType, params.itemId);
  if (exists) {
    return {
      saved: saved.filter((s) => !(s.userId === params.userId && s.itemType === params.itemType && s.itemId === params.itemId)),
      isNowSaved: false,
    };
  }
  return {
    saved: [...saved, { id: params.id, userId: params.userId, itemType: params.itemType, itemId: params.itemId, savedAt: params.now }],
    isNowSaved: true,
  };
}
