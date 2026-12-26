import type { FeedbackMessage } from '../../../shared/adminFeedback.ts';
import { keptUntil } from '../../../shared/retention.ts';
import { pageHref } from '../addresses/hrefs.ts';
import { CopyableText } from '../CopyableText.tsx';
import { kindNames } from '../visitor-feedback/kindNames.ts';
import { saveMark } from './adminApi.ts';
import { formatDate } from './formats.ts';
import { itemHeadingId } from './Inbox.tsx';
import { ticketDraft } from './ticketDraft.ts';
import { useSaving } from './useSaving.ts';

interface FeedbackItemProps {
  message: FeedbackMessage;
  /** Called with the message as it is now, and what happened to it. */
  onChange: (message: FeedbackMessage, status: string) => void;
}

export function FeedbackItem({ message, onChange }: FeedbackItemProps) {
  const { id, kind, page, sentAt, isHandled } = message;
  const headingId = itemHeadingId(id);
  const { hasFailed, save } = useSaving();

  function toggle() {
    const mark = { id, isHandled: !isHandled };
    return save(
      () => saveMark(mark),
      () =>
        onChange(
          { ...message, ...mark },
          mark.isHandled ? 'Marked as handled.' : 'Marked as not handled.',
        ),
    );
  }

  return (
    <article className="inbox__message" aria-labelledby={headingId}>
      <h2 id={headingId} tabIndex={-1}>
        {kindNames[kind]}
      </h2>
      <p className="inbox__about">
        {isHandled && <strong>Handled</strong>}
        <time dateTime={sentAt}>{formatDate(sentAt)}</time>
        {page && <a href={pageHref(page)}>{page}</a>}
        <span>Deleted after {formatDate(keptUntil(sentAt))}</span>
      </p>
      {/* React draws it as text, so nothing a visitor writes becomes a link or runs. */}
      <CopyableText
        text={ticketDraft(message, window.location.origin)}
        preview={message.message}
        label="Message"
        buttonName="Copy as a ticket"
        copiedMessage="Copied. Paste it into a new Jira ticket."
      />
      <button type="button" className="button button--quiet" onClick={() => void toggle()}>
        {isHandled ? 'Mark as not handled' : 'Mark as handled'}
      </button>
      <span role="status" className="inbox__problem">
        {hasFailed && 'That didn’t save. Reload the page and try again.'}
      </span>
    </article>
  );
}
