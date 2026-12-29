import { useReducer, useState } from 'react';
import { reviewHref, reviewsHref } from '../addresses/hrefs.ts';
import { loadBestScores, saveBestScore } from '../best-scores/bestScores.ts';
import { findReview, reviews } from '../catalog/reviews.ts';
import { ListNav } from '../list-nav/ListNav.tsx';
import { LostScreen } from '../page-loading/LostScreen.tsx';
import { countSolve, countStart } from '../play-counts/countPlay.ts';
import { offersScore } from '../scored-rounds/scoredChoice.ts';
import { useIsScored } from '../scored-rounds/useIsScored.ts';
import { browserStore, type ClearableStore } from '../storage/store.ts';
import ReviewPage from './ReviewPage.tsx';

interface ReviewSectionProps {
  reviewId: string;
  /** Where progress is kept. The browser's storage unless a test says so. */
  store?: ClearableStore;
  /** Called once a finished review is in the store. */
  onProgress?: () => void;
}

/** The page of one code review, with the way to the others. */
export default function ReviewSection({
  reviewId,
  store: givenStore,
  onProgress,
}: ReviewSectionProps) {
  const [store] = useState(() => givenStore ?? browserStore());
  const bestScores = loadBestScores(store);
  // Finishing the first review is what makes playing for a score possible, on this page as well.
  const [, showNewScore] = useReducer((finished: number) => finished + 1, 0);
  const [isScored, chooseIsScored] = useIsScored(store, bestScores);
  const review = findReview(reviewId);
  const list = { name: 'All code reviews', href: reviewsHref };
  if (!review) {
    return <LostScreen message={`There’s no code review called “${reviewId}”.`} nearby={list} />;
  }

  const isDone = (id: string) => loadBestScores(store)[id] !== undefined;
  return (
    <>
      <ListNav
        key={`nav-${review.id}`}
        list={{ ...list, items: reviews, hrefOf: reviewHref, isDone, doneWord: 'Reviewed' }}
        currentId={review.id}
      />
      <ReviewPage
        key={review.id}
        reviewId={review.id}
        store={store}
        startsScored={isScored}
        offersScore={offersScore(isScored, bestScores)}
        onScoredChange={chooseIsScored}
        onAction={() => countStart(store, review.id)}
        onSent={(id, score) => {
          countSolve(store, id);
          saveBestScore(store, id, score);
          showNewScore();
          onProgress?.();
        }}
      />
    </>
  );
}
