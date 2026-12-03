import { beforeAll, describe, expect, it } from 'vitest';
import en from './en.json';
import ar from './ar.json';
import { ensureDictionary, translate } from './core';
import { translateMessage } from './index';
import { msg } from './messages';
import { formatAge, formatSar } from '@/utils/format';
import { formatDate } from '@/utils/dates';

beforeAll(() => ensureDictionary('ar'));

const PLURAL = /_(zero|one|two|few|many|other)$/;

function leafKeys(node: unknown, prefix = ''): string[] {
  return Object.entries(node as Record<string, unknown>).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? [path] : leafKeys(value, path);
  });
}

/** Keys with plural suffixes collapsed, e.g. "stays.found_one" -> "stays.found". */
const baseKeys = (dict: unknown) => [...new Set(leafKeys(dict).map((k) => k.replace(PLURAL, '')))].sort();

describe('translation files', () => {
  it('en.json and ar.json have exactly the same keys (plural forms aside)', () => {
    expect(baseKeys(ar)).toEqual(baseKeys(en));
  });

  it('every plural has an _other form in both languages', () => {
    for (const dict of [en, ar]) {
      const keys = leafKeys(dict);
      for (const k of keys.filter((key) => PLURAL.test(key))) {
        expect(keys).toContain(k.replace(PLURAL, '_other'));
      }
    }
  });

  it('keeps the same {{placeholders}} in both languages', () => {
    const lookup = (dict: unknown, path: string) => path.split('.').reduce<unknown>((n, p) => (n as Record<string, unknown>)?.[p], dict) as string | undefined;
    const vars = (s: string) => [...s.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).filter((v) => v !== 'count');
    for (const key of leafKeys(en)) {
      const arText = lookup(ar, key) ?? lookup(ar, key.replace(PLURAL, '_other'));
      if (!arText) continue; // plural form that Arabic phrases differently
      expect(new Set(vars(arText)), key).toEqual(new Set(vars(lookup(en, key)!)));
    }
  });
});

describe('translate()', () => {
  it('interpolates values and picks English plural forms', () => {
    expect(translate('stays.found', { count: 1 }, 'en')).toBe('1 stay found');
    expect(translate('stays.found', { count: 4 }, 'en')).toBe('4 stays found');
  });

  it('uses all Arabic plural categories', () => {
    expect(translate('common.nights', { count: 1 }, 'ar')).toBe('ليلة واحدة');
    expect(translate('common.nights', { count: 2 }, 'ar')).toBe('ليلتان');
    expect(translate('common.nights', { count: 3 }, 'ar')).toBe('3 ليالٍ');
    expect(translate('common.nights', { count: 11 }, 'ar')).toBe('11 ليلة');
    expect(translate('adopt.count', { count: 0 }, 'ar')).toBe('لا يوجد حيوانات');
  });

  it('translates logic messages, including nested terms and ages', () => {
    const m = msg('petTooYoung', { pet: 'Luna', age: { age: 3 }, minAge: { age: 6 } });
    expect(translateMessage(m, 'en')).toBe('Luna is 3 months old; this facility accepts pets from 6 months.');
    expect(translateMessage(m, 'ar')).toBe('عمر Luna 3 أشهر، وهذا المكان يستقبل الحيوانات من عمر 6 أشهر.');
  });
});

describe('Arabic formatting', () => {
  it('formats prices, ages and Gregorian dates with 0-9 digits', () => {
    expect(formatSar(350, 'en')).toBe('350 SAR');
    expect(formatSar(350, 'ar')).toBe('350 ر.س');
    expect(formatAge(26, 'ar')).toBe('سنتان وشهران');
    const date = formatDate('2026-12-03', undefined, 'ar');
    expect(date).toContain('2026');
    expect(date).toMatch(/ديسمبر/);
    expect(date).not.toMatch(/[٠-٩]/);
  });
});
