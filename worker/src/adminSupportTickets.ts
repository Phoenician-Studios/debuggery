import {
  supportTicketListSchema,
  ticketStateChangeSchema,
} from '../../shared/adminSupportTickets.ts';
import type { Env } from './env.ts';
import { refusal } from './handledError.ts';
import { readBody } from './readBody.ts';
import { changeTicketState, listTickets } from './supportTicketStore.ts';

/** What players asked, for an admin to answer. The gate has turned everyone else away. */
export async function showTickets(_request: Request, env: Env): Promise<Response> {
  return Response.json(supportTicketListSchema.parse({ tickets: await listTickets(env.DB) }));
}

export async function setTicketState(request: Request, env: Env): Promise<Response> {
  if (!(await changeTicketState(env.DB, await readBody(request, ticketStateChangeSchema)))) {
    throw refusal(410, 'gone', 'The ticket has been deleted');
  }
  return new Response(null, { status: 204 });
}
