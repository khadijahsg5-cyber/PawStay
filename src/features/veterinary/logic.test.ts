import { describe, expect, it } from 'vitest';
import { CLINICS } from '@/data/clinics';
import { everyDay } from '@/data/helpers';
import { DEFAULT_CLINIC_FILTERS, filterClinics, isOpenAt, riyadhClock } from './logic';

/** Build an instant from a Jeddah (UTC+3) wall-clock time. */
const jeddah = (iso: string) => new Date(`${iso}+03:00`);

describe('BF-03 opening hours (BR-V-05)', () => {
  it('converts to Jeddah time', () => {
    // 2026-12-02 is a Wednesday.
    expect(riyadhClock(jeddah('2026-12-02T23:30:00'))).toEqual({ day: 'wed', minutes: 23 * 60 + 30 });
  });

  it('handles regular hours and closed days', () => {
    const hours = everyDay('09:00', '17:00', ['fri']);
    expect(isOpenAt(hours, jeddah('2026-12-02T10:00:00'))).toBe(true);
    expect(isOpenAt(hours, jeddah('2026-12-02T17:00:00'))).toBe(false);
    expect(isOpenAt(hours, jeddah('2026-12-04T10:00:00'))).toBe(false); // Friday
  });

  it('handles overnight slots that end the next morning', () => {
    const hours = everyDay('18:00', '06:00', ['fri']);
    expect(isOpenAt(hours, jeddah('2026-12-02T23:00:00'))).toBe(true);
    expect(isOpenAt(hours, jeddah('2026-12-03T03:00:00'))).toBe(true); // Thu 3am belongs to Wed night
    expect(isOpenAt(hours, jeddah('2026-12-03T12:00:00'))).toBe(false);
    expect(isOpenAt(hours, jeddah('2026-12-05T03:00:00'))).toBe(false); // Sat 3am: Friday was closed
  });

  it('treats 00:00-24:00 as open all day', () => {
    expect(isOpenAt(everyDay('00:00', '24:00'), jeddah('2026-12-02T03:00:00'))).toBe(true);
  });
});

describe('BF-03 clinic filtering', () => {
  const noon = jeddah('2026-12-02T12:00:00');

  it('defaults to cat-friendly clinics', () => {
    const result = filterClinics(CLINICS, DEFAULT_CLINIC_FILTERS, noon);
    expect(result.every((c) => c.acceptedSpecies.includes('cat'))).toBe(true);
  });

  it('requires every selected service', () => {
    const result = filterClinics(CLINICS, { ...DEFAULT_CLINIC_FILTERS, services: ['surgery', 'ultrasound'] }, noon);
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((c) => c.services.includes('surgery') && c.services.includes('ultrasound'))).toBe(true);
  });

  it('filters emergency clinics and clinics open now', () => {
    const emergency = filterClinics(CLINICS, { ...DEFAULT_CLINIC_FILTERS, emergencyOnly: true }, noon);
    expect(emergency.every((c) => c.emergency.available)).toBe(true);

    const threeAm = jeddah('2026-12-02T03:00:00');
    const openAt3 = filterClinics(CLINICS, { ...DEFAULT_CLINIC_FILTERS, openNow: true }, threeAm).map((c) => c.id);
    expect(openAt3).toEqual(expect.arrayContaining(['vet-red-sea-24', 'vet-andalus-night']));
    expect(openAt3).not.toContain('vet-hamra-companion');
  });

  it('filters by district, search text and PawStay rating only (not demo Google)', () => {
    expect(filterClinics(CLINICS, { ...DEFAULT_CLINIC_FILTERS, districts: ['Al Zahra'] }, noon).map((c) => c.id)).toEqual(['vet-feline-first']);
    expect(filterClinics(CLINICS, { ...DEFAULT_CLINIC_FILTERS, query: 'feline' }, noon).map((c) => c.id)).toEqual(['vet-feline-first']);
    // No PawStay ratings given -> min rating removes everything, even with high demo Google ratings (BR-V-01).
    expect(filterClinics(CLINICS, { ...DEFAULT_CLINIC_FILTERS, minRating: 4 }, noon)).toEqual([]);
  });
});
