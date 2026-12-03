import { Fragment, useMemo, useSyncExternalStore } from 'react';
import { directionOf, getLanguage, setLanguage, subscribeLanguage, translate, type Language, type TKey, type TValues } from './core';
import type { Message, MessageValue } from './messages';
import { formatAge, formatList } from '@/utils/format';

export { setLanguage, translate, type Language, type TKey, type TValues } from './core';
export { msg, type Message } from './messages';

function resolveValue(value: MessageValue, lang: Language): string | number {
  if (typeof value === 'string' || typeof value === 'number') return value;
  if ('age' in value) return formatAge(value.age, lang);
  if ('term' in value) return translate(value.term, undefined, lang);
  return formatList(value.list.map((v) => String(resolveValue(v, lang))), lang);
}

/** Translate a language-neutral message returned by the business logic. */
export function translateMessage(message: Message, lang: Language = getLanguage()): string {
  const values: TValues = {};
  for (const [name, value] of Object.entries(message.values ?? {})) values[name] = resolveValue(value, lang);
  return translate(`errors.${message.code}`, values, lang);
}

/**
 * Current language plus translation helpers. Components that call this
 * re-render when the language changes.
 */
export function useI18n() {
  const lang = useSyncExternalStore(subscribeLanguage, getLanguage, getLanguage);
  return useMemo(
    () => ({
      lang,
      dir: directionOf(lang),
      setLanguage,
      t: (key: TKey, values?: TValues) => translate(key, values, lang),
      tm: (message: Message) => translateMessage(message, lang),
    }),
    [lang],
  );
}

/**
 * Renders a translation that contains <strong>…</strong>. The text is never
 * parsed as HTML: only the <strong> markers become elements.
 */
export function Trans({ k, values }: { k: TKey; values?: TValues }) {
  const { t } = useI18n();
  const parts = t(k, values).split(/<strong>(.*?)<\/strong>/);
  return (
    <>
      {parts.map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}
