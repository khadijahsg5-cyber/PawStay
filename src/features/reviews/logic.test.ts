import { describe, expect, it } from 'vitest';
import type { Review } from '@/types/models';
import { createReview, deleteReview, ratingSummary, updateReview, validateReview } from './logic';

const NOW = '2026-12-01T10:00:00.000Z';
const good = { rating: 5, title: 'Lovely clinic', body: 'Gentle with my nervous cat.' };
const base = { now: NOW, userId: 'u1', authorName: 'Sara', targetType: 'clinic' as const, targetId: 'vet-1' };

function seeded(): Review[] {
  const res = createReview([], { ...base, id: 'r1', input: good });
  if (!res.ok) throw new Error(res.error.code);
  return res.reviews;
}

describe('review rules (BR-V-02..04)', () => {
  it('validates rating, title and body', () => {
    expect(Object.keys(validateReview({ rating: 0, title: 'ok', body: 'short' }))).toEqual(['rating', 'title', 'body']);
    expect(validateReview({ rating: 3.5, title: 'Fine', body: 'It was fine overall.' }).rating).toBeDefined();
    expect(validateReview(good)).toEqual({});
  });

  it('creates a review with trimmed text', () => {
    const res = createReview([], { ...base, id: 'r1', input: { ...good, title: '  Lovely clinic  ' } });
    expect(res.ok && res.review).toMatchObject({ id: 'r1', title: 'Lovely clinic', rating: 5, userId: 'u1' });
  });

  it('allows only one review per user per place', () => {
    const res = createReview(seeded(), { ...base, id: 'r2', input: good });
    expect(res.ok).toBe(false);
    const other = createReview(seeded(), { ...base, id: 'r3', targetId: 'vet-2', input: good });
    expect(other.ok).toBe(true);
  });

  it('lets only the author edit, and records the edit time', () => {
    const later = '2026-12-05T10:00:00.000Z';
    expect(updateReview(seeded(), 'r1', 'u2', good, later).ok).toBe(false);
    const res = updateReview(seeded(), 'r1', 'u1', { ...good, rating: 3 }, later);
    expect(res.ok && res.review.rating).toBe(3);
    expect(res.ok && res.review.updatedAt).toBe(later);
    expect(res.ok && res.review.createdAt).toBe(NOW);
  });

  it('lets only the author delete', () => {
    expect(deleteReview(seeded(), 'r1', 'u2').ok).toBe(false);
    const res = deleteReview(seeded(), 'r1', 'u1');
    expect(res.ok && res.reviews).toEqual([]);
  });

  it('averages ratings for one place only', () => {
    let reviews = seeded();
    const second = createReview(reviews, { ...base, id: 'r2', userId: 'u2', input: { ...good, rating: 4 } });
    if (second.ok) reviews = second.reviews;
    const elsewhere = createReview(reviews, { ...base, id: 'r3', userId: 'u3', targetId: 'vet-2', input: { ...good, rating: 1 } });
    if (elsewhere.ok) reviews = elsewhere.reviews;
    expect(ratingSummary(reviews, 'clinic', 'vet-1')).toEqual({ average: 4.5, count: 2 });
    expect(ratingSummary(reviews, 'facility', 'vet-1')).toEqual({ average: 0, count: 0 });
  });
});
