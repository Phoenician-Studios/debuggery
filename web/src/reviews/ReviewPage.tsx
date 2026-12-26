import { useState } from 'react';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import { Loading } from '../Loading.tsx';
import { useLoaded } from '../useLoaded.ts';
import { newDraft } from './draft.ts';
import { loadedReview, loadReview } from './loadReview.ts';
import type { ReviewRecording } from './recording.ts';
import { ReviewScreen, type ReviewScreenProps } from './ReviewScreen.tsx';
import { loadDraft, saveDraft } from './savedReviews.ts';

interface PassedOn extends Omit<
  ReviewScreenProps,
  'review' | 'draft' | 'onChange' | 'onStartOver'
> {
  store: ClearableStore;
  /** Whether the player last chose to play for a score, or to practice. */
  startsScored: boolean;
}

/** Opens a code review once its Recording has arrived. */
export default function ReviewPage({ reviewId, ...rest }: PassedOn & { reviewId: string }) {
  const review = useLoaded(() => loadReview(reviewId), loadedReview(reviewId));
  if (!review) return <Loading shape="workspace" />;
  return <SavedReview review={review} {...rest} />;
}

/** Opens the review where the player left it, and keeps what they do from there. */
function SavedReview({
  review,
  store,
  startsScored,
  ...rest
}: PassedOn & { review: ReviewRecording }) {
  const [restarts, setRestarts] = useState(0);
  return (
    <ReviewScreen
      key={restarts}
      review={review}
      store={store}
      draft={loadDraft(store, review) ?? newDraft(startsScored)}
      onChange={(draft) => saveDraft(store, review, draft)}
      onStartOver={() => {
        saveDraft(store, review, newDraft(startsScored));
        setRestarts(restarts + 1);
      }}
      {...rest}
    />
  );
}
