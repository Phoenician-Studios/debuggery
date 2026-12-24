import summaries from 'virtual:review-summaries';
import { byDifficulty } from '../difficulty/difficulty.ts';
import type { ReviewSummary } from './recording.ts';

/** Every recorded code review, easiest first. `loadReview` gets the rest of one. */
export const reviews: readonly ReviewSummary[] = summaries.toSorted(byDifficulty);

export function findReview(id: string): ReviewSummary | undefined {
  return reviews.find((review) => review.id === id);
}
