import { supportTicketSchema } from '../../shared/supportTicket.ts';
import { requireUnderLimit } from './addressLimit.ts';
import type { Env } from './env.ts';
import { refusal } from './handledError.ts';
import { readBody } from './readBody.ts';
import { requireSameOrigin } from './sameOrigin.ts';
import { saveTicket } from './supportTicketStore.ts';

/** Saves a player's question, and answers with the number of the ticket. */
export async function receiveTicket(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  await requireUnderLimit(request, env.SUPPORT_LIMIT);

  const ticket = await readBody(request, supportTicketSchema);
  const number = await saveTicket(env.DB, ticket, new Date());
  if (!number) throw refusal(429, 'full-today', 'The site reached its daily limit for tickets');
  return Response.json({ number }, { status: 201 });
}
