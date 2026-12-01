import type { Review, ReviewTargetType } from '@/types/models';

/**
 * Review rules shared by facilities and clinics (BR-V-02..04, BR-G-04).
 * Functions are pure: they take the current list and return a new list,
 * or an error message. The store decides when to persist.
 */

export interface ReviewInput {
  rating: number;
  title: string;
  body: string;
}

export type ReviewErrors = Partial<Record<keyof ReviewInput, string>>;

export function validateReview(input: ReviewInput): ReviewErrors {
  const errors: ReviewErrors = {};
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    errors.rating = 'Choose a rating from 1 to 5 paws.';
  }
  const title = input.title.trim();
  if (title.length < 3 || title.length > 80) errors.title = 'Title should be 3 to 80 characters.';
  const body = input.body.trim();
  if (body.length < 10 || body.length > 1000) errors.body = 'Review should be 10 to 1000 characters.';
  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0;
}

export function findUserReview(reviews: Review[], userId: string, targetType: ReviewTargetType, targetId: string): Review | undefined {
  return reviews.find((r) => r.userId === userId && r.targetType === targetType && r.targetId === targetId);
}

type Result = { ok: true; reviews: Review[]; review: Review } | { ok: false; error: string };

export function createReview(
  reviews: Review[],
  params: { id: string; now: string; userId: string; authorName: string; targetType: ReviewTargetType; targetId: string; input: ReviewInput },
): Result {
  const errors = validateReview(params.input);
  if (hasErrors(errors)) return { ok: false, error: Object.values(errors)[0]! };
  // BR-V-02: one review per user per place.
  if (findUserReview(reviews, params.userId, params.targetType, params.targetId)) {
    return { ok: false, error: 'You have already reviewed this place. Edit your existing review instead.' };
  }
  const review: Review = {
    id: params.id,
    targetType: params.targetType,
    targetId: params.targetId,
    userId: params.userId,
    authorName: params.authorName,
    rating: params.input.rating as Review['rating'],
    title: params.input.title.trim(),
    body: params.input.body.trim(),
    createdAt: params.now,
    updatedAt: params.now,
  };
  return { ok: true, reviews: [...reviews, review], review };
}

export function updateReview(reviews: Review[], reviewId: string, userId: string, input: ReviewInput, now: string): Result {
  const existing = reviews.find((r) => r.id === reviewId);
  if (!existing) return { ok: false, error: 'Review not found.' };
  if (existing.userId !== userId) return { ok: false, error: 'You can only edit your own reviews.' }; // BR-G-04
  const errors = validateReview(input);
  if (hasErrors(errors)) return { ok: false, error: Object.values(errors)[0]! };
  const review: Review = {
    ...existing,
    rating: input.rating as Review['rating'],
    title: input.title.trim(),
    body: input.body.trim(),
    updatedAt: now,
  };
  return { ok: true, reviews: reviews.map((r) => (r.id === reviewId ? review : r)), review };
}

export function deleteReview(reviews: Review[], reviewId: string, userId: string): { ok: true; reviews: Review[] } | { ok: false; error: string } {
  const existing = reviews.find((r) => r.id === reviewId);
  if (!existing) return { ok: false, error: 'Review not found.' };
  if (existing.userId !== userId) return { ok: false, error: 'You can only delete your own reviews.' };
  return { ok: true, reviews: reviews.filter((r) => r.id !== reviewId) };
}

export interface RatingSummary {
  average: number;
  count: number;
}

/** BR-V-04: PawStay rating is computed only from PawStay reviews. */
export function ratingSummary(reviews: Review[], targetType: ReviewTargetType, targetId: string): RatingSummary {
  const relevant = reviews.filter((r) => r.targetType === targetType && r.targetId === targetId);
  if (relevant.length === 0) return { average: 0, count: 0 };
  const sum = relevant.reduce((acc, r) => acc + r.rating, 0);
  return { average: Math.round((sum / relevant.length) * 10) / 10, count: relevant.length };
}
