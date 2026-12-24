import { feedbackSchema } from '../../shared/feedback.ts';
import type { Env } from './env.ts';
import { saveFeedback } from './feedbackStore.ts';
import { refusal } from './handledError.ts';
import { readBody } from './readBody.ts';
import { requireSameOrigin } from './sameOrigin.ts';

/** Saves a visitor's message, unless they or the whole site have sent too many. */
export async function receiveFeedback(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  // Cloudflare counts by address for a minute. We never store the address or log it.
  const address = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const { success } = await env.FEEDBACK_LIMIT.limit({ key: address });
  if (!success) throw refusal(429, 'too-many', 'One address sent too much feedback');

  const feedback = await readBody(request, feedbackSchema);
  if (!(await saveFeedback(env.DB, feedback, new Date()))) {
    throw refusal(429, 'too-many', 'The site reached its daily limit for feedback');
  }
  return new Response(null, { status: 204 });
}
