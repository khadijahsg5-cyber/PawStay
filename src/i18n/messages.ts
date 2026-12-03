import type { TKey } from './core';

/**
 * Language-neutral messages returned by the pure business logic.
 *
 * Logic functions never return English sentences: they return an error
 * `code` (a key under "errors" in the translation files) plus the values the
 * sentence needs. The UI translates them with `tm()` from useI18n().
 *
 * Values that themselves depend on the language are passed as objects:
 *   { age: 14 }          -> formatted age, e.g. "1 yr 2 mo" / "سنة وشهران"
 *   { term: 'common…' }  -> another translation key, e.g. a status name
 *   { list: [...] }      -> a localised list, e.g. "a, b and c" / "أ وب وج"
 */

export type ErrorCode = Extract<TKey, `errors.${string}`> extends `errors.${infer Code}` ? Code : never;

export type MessageValue = string | number | { age: number } | { term: TKey } | { list: MessageValue[] };

export interface Message {
  code: ErrorCode;
  values?: Record<string, MessageValue>;
}

export function msg(code: ErrorCode, values?: Record<string, MessageValue>): Message {
  return values ? { code, values } : { code };
}
