import en from './en.json';
import { readJSON, writeJSON } from '@/services/storage';

/**
 * PawStay's tiny translation layer (no i18n library).
 *
 * - All UI text lives in en.json / ar.json, grouped by area. Keys are typed
 *   from en.json, so a typo or a missing English key fails the typecheck.
 * - Placeholders use {{name}}. Passing `count` picks a plural form with
 *   Intl.PluralRules: "<key>_zero|_one|_two|_few|_many|_other". English
 *   only needs _one/_other; Arabic uses all six.
 * - A key missing from ar.json falls back to English, never to the raw key.
 * - The chosen language is kept in LocalStorage ("pawstay:v1:language") and
 *   mirrored on <html lang dir> so the browser handles RTL layout.
 * - English ships with the app; ar.json is loaded on demand (only Arabic
 *   visitors download it), before the language switches.
 */

export type Language = 'en' | 'ar';
export const LANGUAGES: readonly Language[] = ['en', 'ar'];
export const DEFAULT_LANGUAGE: Language = 'en';
export const LANGUAGE_STORAGE_NAME = 'language';

/** Locale used for Intl formatting. Arabic keeps the Gregorian calendar and 0-9 digits. */
export const INTL_LOCALE: Record<Language, string> = {
  en: 'en-GB',
  ar: 'ar-SA-u-ca-gregory-nu-latn',
};

type PluralSuffix = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';
type Leaves<T, P extends string = ''> = T extends string
  ? P
  : { [K in keyof T & string]: Leaves<T[K], P extends '' ? K : `${P}.${K}`> }[keyof T & string];
type StripPlural<K> = K extends `${infer Base}_${PluralSuffix}` ? Base : K;

/** Every translation key, e.g. "stays.title" or "stays.found" (plural base). */
export type TKey = StripPlural<Leaves<typeof en>>;
export type TValues = Record<string, string | number>;

const DICTIONARIES: Partial<Record<Language, unknown>> = { en };

/** Load a language's dictionary if it is not loaded yet. */
export async function ensureDictionary(lang: Language): Promise<void> {
  if (DICTIONARIES[lang]) return;
  if (lang === 'ar') DICTIONARIES.ar = (await import('./ar.json')).default;
}
const pluralRules = new Map<Language, Intl.PluralRules>();

function lookup(dict: unknown, path: string): string | undefined {
  let node: unknown = dict;
  for (const part of path.split('.')) {
    if (node === null || typeof node !== 'object') return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' && node !== '' ? node : undefined;
}

function pluralCategory(lang: Language, count: number): string {
  let rules = pluralRules.get(lang);
  if (!rules) {
    rules = new Intl.PluralRules(INTL_LOCALE[lang]);
    pluralRules.set(lang, rules);
  }
  return rules.select(count);
}

function resolve(lang: Language, key: string, count: number | undefined): string | undefined {
  const dict = DICTIONARIES[lang];
  if (count === undefined) return lookup(dict, key);
  return lookup(dict, `${key}_${pluralCategory(lang, count)}`) ?? lookup(dict, `${key}_other`) ?? lookup(dict, key);
}

/** Translate a key for a language (defaults to the current one). */
export function translate(key: TKey, values?: TValues, lang: Language = current): string {
  const count = typeof values?.count === 'number' ? values.count : undefined;
  const text = resolve(lang, key, count) ?? (lang === 'en' ? undefined : resolve('en', key, count)) ?? '';
  if (!values) return text;
  return text.replace(/\{\{(\w+)\}\}/g, (match, name: string) => (values[name] !== undefined ? String(values[name]) : match));
}

export function directionOf(lang: Language): 'ltr' | 'rtl' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

// ---------------------------------------------------------------------------
// Current language (a tiny external store, read with useSyncExternalStore)
// ---------------------------------------------------------------------------

export function readStoredLanguage(): Language {
  const stored = readJSON<unknown>(LANGUAGE_STORAGE_NAME, DEFAULT_LANGUAGE);
  return stored === 'ar' ? 'ar' : 'en';
}

// Starts in English; main.tsx awaits loadStoredLanguage() before the first render.
let current: Language = DEFAULT_LANGUAGE;
const listeners = new Set<() => void>();

function syncDocument(lang: Language) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.documentElement.dir = directionOf(lang);
  document.title = translate('common.documentTitle', undefined, lang);
}

function apply(lang: Language) {
  current = lang;
  syncDocument(lang);
  listeners.forEach((listener) => listener());
}

export function getLanguage(): Language {
  return current;
}

/** Switch language, remember the choice and update <html lang dir>. */
export async function setLanguage(lang: Language): Promise<void> {
  writeJSON(LANGUAGE_STORAGE_NAME, lang);
  await ensureDictionary(lang);
  apply(lang);
}

/** Apply the stored choice, as on a fresh page load (used at boot and in tests). */
export async function loadStoredLanguage(): Promise<void> {
  const lang = readStoredLanguage();
  await ensureDictionary(lang);
  apply(lang);
}

export function subscribeLanguage(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

syncDocument(current);
