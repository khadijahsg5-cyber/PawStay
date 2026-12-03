import { describe, expect, it, vi } from 'vitest';

// Simulate an ar.json that is missing most keys.
vi.mock('./ar.json', () => ({ default: { nav: { home: 'الرئيسية' } } }));

describe('missing Arabic translations', () => {
  it('fall back to English, never to the raw key', async () => {
    // The test setup already loaded the real dictionaries; load core again with the mock.
    vi.resetModules();
    const { ensureDictionary, translate } = await import('./core');
    await ensureDictionary('ar');
    expect(translate('nav.home', undefined, 'ar')).toBe('الرئيسية');
    expect(translate('stays.title', undefined, 'ar')).toBe('find a stay');
    expect(translate('stays.found', { count: 2 }, 'ar')).toBe('2 stays found');
  });
});
