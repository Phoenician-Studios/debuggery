import { z } from 'zod/mini';

/** Answered means that it's the player's turn, and closed that there's nothing left to do. */
export const ticketStates = ['open', 'answered', 'closed'] as const;

export type TicketState = (typeof ticketStates)[number];

/** At most this many that are open, and as many that aren't. */
export const maxTicketsShown = 200;

/** What `GET /api/admin/support-tickets` answers, the newest first. */
export const supportTicketListSchema = z.object({
  tickets: z.array(
    z.object({
      number: z.string(),
      email: z.string(),
      message: z.string(),
      /** Null when it isn't about one page. */
      page: z.nullable(z.string()),
      state: z.enum(ticketStates),
      sentAt: z.string(),
      lastMessageAt: z.string(),
    }),
  ),
});

export type SavedTicket = z.infer<typeof supportTicketListSchema>['tickets'][number];

/** What admin sends to `POST /api/admin/support-tickets/state`. */
export const ticketStateChangeSchema = z.object({
  number: z.string(),
  state: z.enum(ticketStates),
});

export type TicketStateChange = z.infer<typeof ticketStateChangeSchema>;
