import { describe, expect, it } from 'vitest';
import { clearAllPawStayData, readJSON, storageKey, writeJSON } from './storage';

describe('storage (LocalStorage persistence)', () => {
  it('namespaces and versions every key', () => {
    expect(storageKey('reservations')).toBe('pawstay:v1:reservations');
  });

  it('round-trips JSON values', () => {
    writeJSON('pets', [{ id: 'p1', name: 'Luna' }]);
    expect(readJSON('pets', [])).toEqual([{ id: 'p1', name: 'Luna' }]);
  });

  it('returns the fallback for missing keys', () => {
    expect(readJSON('nothing-here', 'fallback')).toBe('fallback');
  });

  it('returns the fallback when stored data is corrupted', () => {
    window.localStorage.setItem(storageKey('broken'), '{not json');
    expect(readJSON('broken', { ok: true })).toEqual({ ok: true });
  });

  it('demo reset clears only PawStay keys', () => {
    writeJSON('a', 1);
    window.localStorage.setItem('pawstay:v0:old', 'x');
    window.localStorage.setItem('someone-else', 'keep me');

    const removed = clearAllPawStayData();

    expect(removed).toBe(2);
    expect(window.localStorage.getItem('someone-else')).toBe('keep me');
    expect(readJSON('a', null)).toBeNull();
  });

  it('survives an unavailable store', () => {
    expect(readJSON('x', 'fb', null)).toBe('fb');
    expect(writeJSON('x', 1, null)).toBe(false);
    expect(clearAllPawStayData(null)).toBe(0);
  });
});
