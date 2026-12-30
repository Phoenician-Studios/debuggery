import { reviewHref } from '../addresses/hrefs.ts';
import { findReview } from '../catalog/reviews.ts';
import type { BuiltPage } from '../page-loading/builtPage.ts';
import { loadReview } from './loadReview.ts';
import ReviewSection from './ReviewSection.tsx';

/** Gets a review ready to draw at once, for the build to write and for the browser to take over. */
export async function openBuiltReview(reviewId: string): Promise<BuiltPage> {
  if (!findReview(reviewId)) throw new Error(`There’s no code review called ${reviewId}`);
  await loadReview(reviewId);
  return {
    address: reviewHref(reviewId),
    render: ({ store, onProgress }) => (
      <ReviewSection reviewId={reviewId} store={store} onProgress={onProgress} />
    ),
  };
}
