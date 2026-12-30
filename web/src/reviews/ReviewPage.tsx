import { useState } from 'react';
import type { ReviewRecording } from '../catalog/reviewRecording.ts';
import { Loading } from '../Loading.tsx';
import type { ClearableStore } from '../storage/store.ts';
import { useLoaded } from '../useLoaded.ts';
import { hasStarted, newDraft } from './draft.ts';
import { loadedReview, loadReview } from './loadReview.ts';
import { ReviewScreen, type ReviewScreenProps } from './ReviewScreen.tsx';
import { loadDraft, saveDraft } from './savedReviews.ts';

interface PassedOn extends Omit<
  ReviewScreenProps,
  'review' | 'draft' | 'onChange' | 'onStartOver'
> {
  store: ClearableStore;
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
  const saved = loadDraft(store, review);
  return (
    <ReviewScreen
      key={restarts}
      review={review}
      store={store}
      startsScored={startsScored}
      // One with nothing in it goes by the choice as it is now.
      draft={saved && hasStarted(saved) ? saved : newDraft(startsScored)}
      onChange={(draft) => saveDraft(store, review, draft)}
      onStartOver={() => {
        saveDraft(store, review, newDraft(startsScored));
        setRestarts(restarts + 1);
      }}
      {...rest}
    />
  );
}
