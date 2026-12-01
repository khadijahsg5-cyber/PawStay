/** Short unique ids for records created in the browser, e.g. "res_lq3k9x2a8f". */
export function createId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 10)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${random}`;
}

export function nowISO(): string {
  return new Date().toISOString();
}
