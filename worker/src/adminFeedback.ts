import { feedbackListSchema, handledMarkSchema } from '../../shared/adminFeedback.ts';
import type { Env } from './env.ts';
import { listFeedback, markFeedback } from './feedbackStore.ts';
import { refusal } from './handledError.ts';
import { readBody } from './readBody.ts';

/** What visitors wrote, for an admin to read. The gate has turned everyone else away. */
export async function showFeedback(_request: Request, env: Env): Promise<Response> {
  return Response.json(feedbackListSchema.parse({ messages: await listFeedback(env.DB) }));
}

export async function setHandled(request: Request, env: Env): Promise<Response> {
  if (!(await markFeedback(env.DB, await readBody(request, handledMarkSchema)))) {
    throw refusal(410, 'gone', 'The message has been deleted');
  }
  return new Response(null, { status: 204 });
}
