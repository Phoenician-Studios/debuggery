import {
  maxTicketsShown,
  type SavedTicket,
  type TicketStateChange,
} from '../../shared/adminSupportTickets.ts';
import type { SupportTicket } from '../../shared/supportTicket.ts';
import { drawTicketNumber } from './ticketNumber.ts';

/** A flood stops here, before it fills the database or buries the tickets worth answering. */
const maxTicketsPerDay = 200;

/** Saves a ticket and answers with its number, or with null when today's limit is reached. */
export async function saveTicket(
  db: D1Database,
  { email, message, page }: SupportTicket,
  now: Date,
): Promise<string | null> {
  const dayAgo = new Date(now);
  dayAgo.setUTCDate(dayAgo.getUTCDate() - 1);
  // At most one in sixty million is taken, so one of three is always free.
  const numbers = Array.from({ length: 3 }, drawTicketNumber);
  // Counting inside the insert keeps tickets sent at the same moment from slipping past the limit.
  const row = await db
    .prepare(
      `INSERT INTO support_tickets (number, email, message, page, sent_at, last_message_at)
       SELECT value, ?2, ?3, ?4, ?5, ?5 FROM json_each(?1)
       WHERE value NOT IN (SELECT number FROM support_tickets)
         AND (SELECT COUNT(*) FROM support_tickets WHERE sent_at > ?6) < ?7
       LIMIT 1
       RETURNING number`,
    )
    .bind(
      JSON.stringify(numbers),
      email,
      message,
      page,
      now.toISOString(),
      dayAgo.toISOString(),
      maxTicketsPerDay,
    )
    .first<{ number: string }>();
  return row?.number ?? null;
}

/** The newest first. A lot of answered and closed ones never push out one that's still open. */
export async function listTickets(db: D1Database): Promise<SavedTicket[]> {
  const { results } = await db
    .prepare(
      `SELECT number, email, message, page, state, sent_at AS sentAt,
              last_message_at AS lastMessageAt
       FROM (SELECT *, ROW_NUMBER() OVER (PARTITION BY state = 'open' ORDER BY sent_at DESC) AS place
             FROM support_tickets)
       WHERE place <= ? ORDER BY sent_at DESC`,
    )
    .bind(maxTicketsShown)
    .all<SavedTicket>();
  return results;
}

/** Changes where a ticket stands, and answers whether it was still there. */
export async function changeTicketState(
  db: D1Database,
  { number, state }: TicketStateChange,
): Promise<boolean> {
  const { results } = await db
    .prepare('UPDATE support_tickets SET state = ? WHERE number = ? RETURNING number')
    .bind(state, number)
    .all();
  return results.length > 0;
}
