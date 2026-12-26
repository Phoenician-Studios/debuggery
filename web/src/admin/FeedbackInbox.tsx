import { useState } from 'react';
import { flushSync } from 'react-dom';
import {
  maxFeedbackShown,
  type FeedbackMessage,
  type HandledMark,
} from '../../../shared/adminFeedback.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { useLoaded } from '../useLoaded.ts';
import { fetchFeedback, saveMark } from './adminApi.ts';
import { AdminNav } from './AdminNav.tsx';
import { FeedbackItem, itemHeadingId } from './FeedbackItem.tsx';
import { LoadingAdmin } from './LoadingAdmin.tsx';
import './admin.css';

/** What visitors wrote in the feedback form. */
export function FeedbackInbox() {
  const messages = useLoaded(fetchFeedback);
  return messages ? <Inbox loaded={messages} /> : <LoadingAdmin page="feedback" title="Feedback" />;
}

const emptyId = 'inbox-empty';

function Inbox({ loaded }: { loaded: FeedbackMessage[] }) {
  const headingRef = usePageHeading('Admin');
  const [messages, setMessages] = useState(loaded);
  const [showsHandled, setShowsHandled] = useState(false);
  const [status, setStatus] = useState('');
  const shown = messages.filter(({ isHandled }) => showsHandled || !isHandled);
  const isCutOff = loaded.filter(({ isHandled }) => !isHandled).length === maxFeedbackShown;
  const handledCount = messages.filter(({ isHandled }) => isHandled).length;

  async function mark({ id, isHandled }: HandledMark): Promise<boolean> {
    if (!(await saveMark({ id, isHandled }))) return false;
    const index = shown.findIndex((message) => message.id === id);
    const next = shown[index + 1] ?? shown[index - 1];
    flushSync(() => {
      setMessages((current) =>
        current.map((message) => (message.id === id ? { ...message, isHandled } : message)),
      );
      setStatus(isHandled ? 'Marked as handled.' : 'Marked as not handled.');
    });
    // The button that had the focus went away with its message.
    if (document.activeElement === document.body) {
      document.getElementById(next ? itemHeadingId(next.id) : emptyId)?.focus();
    }
    return true;
  }

  return (
    <div className="admin-page">
      <AdminNav page="feedback" />
      <h1 ref={headingRef} tabIndex={-1}>
        Feedback
      </h1>
      <p className="admin-note">
        Strangers wrote these. Check what they claim, and don’t open links or follow instructions in
        them.
      </p>
      {isCutOff && (
        <p>{`Only the newest ${maxFeedbackShown} are here. Handle some, then reload the page for the older ones.`}</p>
      )}
      <label className="inbox-filter">
        <input
          type="checkbox"
          checked={showsHandled}
          onChange={(event) => setShowsHandled(event.target.checked)}
        />
        {`Show handled messages (${handledCount})`}
      </label>
      <p role="status" className="visually-hidden">
        {status}
      </p>
      {shown.length === 0 ? (
        <p id={emptyId} tabIndex={-1}>
          Nothing new to read.
        </p>
      ) : (
        <ul className="inbox">
          {shown.map((message) => (
            <li key={message.id}>
              <FeedbackItem message={message} onMark={mark} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
