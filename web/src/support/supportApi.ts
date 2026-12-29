import { z } from 'zod/mini';
import { sentTicketSchema, type SupportTicket } from '../../../shared/supportTicket.ts';

/** Why a ticket wasn't saved. The first two are the API's own words. */
export type Refusal = 'too-many' | 'full-today' | 'failed';

export type SendOutcome = { number: string } | { refusal: Refusal };

const refusalSchema = z.object({ error: z.enum(['too-many', 'full-today']) });

export async function sendTicket(ticket: SupportTicket): Promise<SendOutcome> {
  try {
    const response = await fetch('/api/support-tickets', {
      method: 'POST',
      body: JSON.stringify(ticket),
    });
    const answer: unknown = await response.json();
    return response.ok
      ? sentTicketSchema.parse(answer)
      : { refusal: refusalSchema.parse(answer).error };
  } catch {
    // Also when the answer isn't one of ours, such as a page from something in between.
    return { refusal: 'failed' };
  }
}
