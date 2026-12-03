import type { Pet, SavedItem, SavedItemType, User } from '@/types/models';
import { msg, type Message } from '@/i18n/messages';

/* Supporting functions: users, pets, saved items. Pure functions. */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface RegisterInput {
  fullName: string;
  email: string;
}

export function validateRegistration(input: RegisterInput, existing: User[]): Partial<Record<keyof RegisterInput, Message>> {
  const e: Partial<Record<keyof RegisterInput, Message>> = {};
  if (input.fullName.trim().length < 2) e.fullName = msg('nameRequired');
  if (!EMAIL.test(input.email.trim())) e.email = msg('emailInvalid');
  else if (existing.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase()))
    e.email = msg('emailTaken');
  return e;
}

export function isValidEmail(email: string): boolean {
  return EMAIL.test(email.trim());
}

export type PetInput = Omit<Pet, 'id' | 'ownerId'>;

export function validatePet(input: PetInput): Partial<Record<keyof PetInput, Message>> {
  const e: Partial<Record<keyof PetInput, Message>> = {};
  if (!input.name.trim()) e.name = msg('petNameRequired');
  if (input.species !== 'cat' && input.species !== 'dog') e.species = msg('speciesRequired');
  if (!Number.isFinite(input.ageMonths) || input.ageMonths < 1 || input.ageMonths > 300) e.ageMonths = msg('ageRange');
  if (input.weightKg !== undefined && (input.weightKg <= 0 || input.weightKg > 90)) e.weightKg = msg('weightRange');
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
