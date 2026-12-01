import { describe, expect, it } from 'vitest';
import { addDays, eachNight, isValidISODate, nightsBetween, rangesOverlap } from './dates';

describe('date helpers', () => {
  it('validates ISO dates, including impossible days', () => {
    expect(isValidISODate('2026-12-24')).toBe(true);
    expect(isValidISODate('2026-02-30')).toBe(false);
    expect(isValidISODate('24/12/2026')).toBe(false);
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29'); // leap year
  });

  it('counts nights and lists each night of a stay', () => {
    expect(nightsBetween('2026-12-10', '2026-12-13')).toBe(3);
    expect(eachNight('2026-12-10', '2026-12-13')).toEqual(['2026-12-10', '2026-12-11', '2026-12-12']);
    expect(eachNight('2026-12-13', '2026-12-10')).toEqual([]);
  });

  it('treats stays as half-open ranges (check-out day can be the next check-in)', () => {
    expect(rangesOverlap('2026-12-01', '2026-12-05', '2026-12-05', '2026-12-08')).toBe(false);
    expect(rangesOverlap('2026-12-01', '2026-12-05', '2026-12-04', '2026-12-08')).toBe(true);
  });
});
