/**
 * Prototype persistence on top of window.localStorage.
 *
 * IMPORTANT: LocalStorage is NOT a secure database. Anything stored here is
 * readable by any script on the page and by the person using the browser.
 * PawStay therefore never stores passwords or real credentials - only
 * fictional demo data and the user's own demo interactions.
 *
 * All keys are namespaced and versioned (e.g. "pawstay:v1:reservations") so a
 * future schema change can bump the version and ignore stale data.
 */

export const STORAGE_NAMESPACE = 'pawstay';
export const STORAGE_VERSION = 'v1';

const prefix = `${STORAGE_NAMESPACE}:${STORAGE_VERSION}:`;

export function storageKey(name: string): string {
  return `${prefix}${name}`;
}

/** Storage interface so tests (or SSR) can swap the backing store. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

function defaultStore(): KeyValueStore | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    // Access can throw when storage is disabled (e.g. strict privacy mode).
    return null;
  }
}

/**
 * Read a JSON value. Returns `fallback` when the key is missing, the store is
 * unavailable, or the stored text is corrupted.
 */
export function readJSON<T>(name: string, fallback: T, store: KeyValueStore | null = defaultStore()): T {
  if (!store) return fallback;
  const raw = store.getItem(storageKey(name));
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** Write a JSON value. Returns false if the write failed (e.g. quota exceeded). */
export function writeJSON<T>(name: string, value: T, store: KeyValueStore | null = defaultStore()): boolean {
  if (!store) return false;
  try {
    store.setItem(storageKey(name), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(name: string, store: KeyValueStore | null = defaultStore()): void {
  store?.removeItem(storageKey(name));
}

/**
 * Demo reset: remove every PawStay key (all versions) and leave unrelated
 * keys from other sites/apps on the same origin untouched.
 */
export function clearAllPawStayData(store: KeyValueStore | null = defaultStore()): number {
  if (!store) return 0;
  const toRemove: string[] = [];
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i);
    if (key?.startsWith(`${STORAGE_NAMESPACE}:`)) toRemove.push(key);
  }
  toRemove.forEach((key) => store.removeItem(key));
  return toRemove.length;
}
