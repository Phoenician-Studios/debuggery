import { useState } from 'react';
import type { FeedbackMessage, HandledMark } from '../../../shared/adminFeedback.ts';
import { keptUntil } from '../../../shared/retention.ts';
import { pageHref } from '../addresses/hrefs.ts';
import { CopyableText } from '../CopyableText.tsx';
import { kindNames } from '../visitor-feedback/kindNames.ts';
import { formatDate } from './formats.ts';
import { ticketDraft } from './ticketDraft.ts';

export const itemHeadingId = (messageId: string) => `feedback-${messageId}`;

interface FeedbackItemProps {
  message: FeedbackMessage;
  /** Answers whether it was saved. */
  onMark: (mark: HandledMark) => Promise<boolean>;
}

export function FeedbackItem({ message, onMark }: FeedbackItemProps) {
  const { id, kind, page, sentAt, isHandled } = message;
  const headingId = itemHeadingId(id);
  const [saving, setSaving] = useState<'idle' | 'saving' | 'failed'>('idle');

  // The button isn't disabled while it saves, because that drops the focus.
  async function toggle() {
    if (saving === 'saving') return;
    setSaving('saving');
    setSaving((await onMark({ id, isHandled: !isHandled })) ? 'idle' : 'failed');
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
        {saving === 'failed' && 'That didn’t save. Reload the page and try again.'}
      </span>
    </article>
  );
}
