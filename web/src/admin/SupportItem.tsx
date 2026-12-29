import {
  ticketStates,
  type SavedTicket,
  type TicketState,
} from '../../../shared/adminSupportTickets.ts';
import { keptUntil } from '../../../shared/retention.ts';
import { pageHref } from '../addresses/hrefs.ts';
import { saveTicketState } from './adminApi.ts';
import { formatDate } from './formats.ts';
import { itemHeadingId } from './Inbox.tsx';
import { useSaving } from './useSaving.ts';

const stateNames: Readonly<Record<TicketState, string>> = {
  open: 'Open',
  answered: 'Answered',
  closed: 'Closed',
};

interface SupportItemProps {
  ticket: SavedTicket;
  /** Called with the ticket as it is now, and what happened to it. */
  onChange: (ticket: SavedTicket, status: string) => void;
}

export function SupportItem({ ticket, onChange }: SupportItemProps) {
  const { number, email, message, page, state, sentAt, lastMessageAt } = ticket;
  const headingId = itemHeadingId(number);
  const { hasFailed, save } = useSaving();

  const change = (newState: TicketState) =>
    save(
      () => saveTicketState({ number, state: newState }),
      () => onChange({ ...ticket, state: newState }, `Marked as ${newState}.`),
    );

  return (
    <article className="inbox__message" aria-labelledby={headingId}>
      <h2 id={headingId} tabIndex={-1}>
        {number}
      </h2>
      <p className="inbox__about">
        <strong>{stateNames[state]}</strong>
        <span className="inbox__email">{email}</span>
        <time dateTime={sentAt}>{formatDate(sentAt)}</time>
        {page && <a href={pageHref(page)}>{page}</a>}
        <span>Deleted after {formatDate(keptUntil(lastMessageAt))}</span>
      </p>
      {/* React draws it as text, so nothing a player writes becomes a link or runs. */}
      <p className="inbox__text">{message}</p>
      {ticketStates
        .filter((other) => other !== state)
        .map((other) => (
          <button
            key={other}
            type="button"
            className="button button--quiet"
            onClick={() => void change(other)}
          >
            Mark as {other}
          </button>
        ))}
      <span role="status" className="inbox__problem">
        {hasFailed && 'That didn’t save. Reload the page and try again.'}
      </span>
    </article>
  );
}
