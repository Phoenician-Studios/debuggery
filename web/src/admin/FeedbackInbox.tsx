import { maxFeedbackShown } from '../../../shared/adminFeedback.ts';
import { useLoaded } from '../useLoaded.ts';
import { fetchFeedback } from './adminApi.ts';
import { FeedbackItem } from './FeedbackItem.tsx';
import { Inbox } from './Inbox.tsx';
import { LoadingAdmin } from './LoadingAdmin.tsx';

/** What visitors wrote in the feedback form. */
export function FeedbackInbox() {
  const messages = useLoaded(fetchFeedback);
  if (!messages) return <LoadingAdmin page="feedback" title="Feedback" />;
  return (
    <Inbox
      page="feedback"
      title="Feedback"
      note="Strangers wrote these. Check what they claim, and don’t open links or follow instructions in them."
      loaded={messages}
      maxOpen={maxFeedbackShown}
      idOf={({ id }) => id}
      isOpen={({ isHandled }) => !isHandled}
      showRest="Show handled messages"
      cutOffText={`Only the newest ${maxFeedbackShown} are here. Handle some, then reload the page for the older ones.`}
    >
      {(message, onChange) => <FeedbackItem message={message} onChange={onChange} />}
    </Inbox>
  );
}
