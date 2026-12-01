import { describe, expect, it } from 'vitest';
import type { User } from '@/types/models';
import { makePet } from '@/tests/fixtures';
import { isSaved, toggleSaved, validatePet, validateRegistration } from './logic';

describe('supporting functions', () => {
  it('toggles saved items per user', () => {
    const first = toggleSaved([], { id: 's1', now: 'x', userId: 'u1', itemType: 'facility', itemId: 'f1' });
    expect(first.isNowSaved).toBe(true);
    expect(isSaved(first.saved, 'u1', 'facility', 'f1')).toBe(true);
    expect(isSaved(first.saved, 'u2', 'facility', 'f1')).toBe(false);
    expect(isSaved(first.saved, null, 'facility', 'f1')).toBe(false);

    const second = toggleSaved(first.saved, { id: 's2', now: 'x', userId: 'u1', itemType: 'facility', itemId: 'f1' });
    expect(second.isNowSaved).toBe(false);
    expect(second.saved).toEqual([]);
  });

  it('validates registration and rejects duplicate emails', () => {
    const existing = [{ email: 'sara@example.com' } as User];
    expect(validateRegistration({ fullName: 'S', email: 'bad' }, existing)).toEqual({ fullName: 'Tell us your name.', email: 'Enter a valid email address.' });
    expect(validateRegistration({ fullName: 'Sara', email: 'SARA@example.com' }, existing).email).toMatch(/already exists/);
    expect(validateRegistration({ fullName: 'Noura', email: 'noura@example.com' }, existing)).toEqual({});
  });

  it('validates pet profiles', () => {
    const { id: _id, ownerId: _o, ...input } = makePet();
    expect(validatePet(input)).toEqual({});
    expect(Object.keys(validatePet({ ...input, name: '', ageMonths: 0, weightKg: -1 }))).toEqual(['name', 'ageMonths', 'weightKg']);
  });
});
