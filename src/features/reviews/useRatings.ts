import { useMemo } from 'react';
import type { ReviewTargetType } from '@/types/models';
import { useApp } from '@/context/AppStore';
import { ratingSummary, type RatingSummary } from './logic';

/** Map of target id -> PawStay rating summary, recomputed when reviews change. */
export function useRatings(targetType: ReviewTargetType, ids: string[]): Record<string, RatingSummary> {
  const { reviews } = useApp();
  const key = ids.join('|');
  return useMemo(() => {
    const map: Record<string, RatingSummary> = {};
    key.split('|').forEach((id) => (map[id] = ratingSummary(reviews, targetType, id)));
    return map;
  }, [reviews, targetType, key]);
}

export function averagesOnly(summaries: Record<string, RatingSummary>): Record<string, number> {
  return Object.fromEntries(Object.entries(summaries).map(([id, s]) => [id, s.average]));
}
