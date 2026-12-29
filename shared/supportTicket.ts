import { z } from 'zod/mini';
import { sitePageSchema } from './sitePage.ts';
import { visitorMessageSchema } from './visitorMessage.ts';

/** The longest an address can be. */
export const maxEmailLength = 254;

export const emailSchema = z.string().check(z.trim(), z.maxLength(maxEmailLength), z.email());

/** What a browser sends to `POST /api/support-tickets`. */
export const supportTicketSchema = z.object({
  /** Where to answer. It says nothing about who owns an account here. */
  email: emailSchema,
  message: visitorMessageSchema,
  /** Null when it isn't about one page. */
  page: z.nullable(sitePageSchema),
});

export type SupportTicket = z.infer<typeof supportTicketSchema>;

/** What it answers. The number is only a name for the ticket: nobody can open one with it. */
export const sentTicketSchema = z.object({ number: z.string() });
