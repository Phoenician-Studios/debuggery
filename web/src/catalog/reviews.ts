import summaries from 'virtual:review-summaries';
import { byDifficulty } from '../difficulty/difficulty.ts';
import type { ReviewRecording, ReviewSummary } from './reviewRecording.ts';

/** Every recorded code review, easiest first. `loadReview` gets the rest of one. */
export const reviews: readonly ReviewSummary[] = summaries.toSorted(byDifficulty);

/**
 * Says what a page is about in a tab or a search result, after its own title. A stack starts with
 * the language.
 */
export function pageKindOf({ stack }: Pick<ReviewRecording, 'stack'>): string {
  const [language] = stack.split(',');
  return `${language} code review`;
}

export function findReview(id: string): ReviewSummary | undefined {
  return reviews.find((review) => review.id === id);
}
