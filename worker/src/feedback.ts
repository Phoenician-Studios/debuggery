import { waitUntil } from 'cloudflare:workers';
import { feedbackSchema } from '../../shared/feedback.ts';
import type { Env } from './env.ts';
import {
  findWaitingFeedback,
  markFiled,
  saveFeedback,
  type SavedFeedback,
} from './feedbackStore.ts';
import { refusal } from './handledError.ts';
import { createTicket, ticketFor } from './jira.ts';
import { readBody } from './readBody.ts';
import { describeError } from './requestLog.ts';
import { requireSameOrigin } from './sameOrigin.ts';

/** The free plan lets one run make 50 requests to other sites. */
const maxFiledPerRun = 40;
/** Leaves alone anything a visitor's own request may still be filing. */
const retryAfterMs = 10 * 60 * 1000;

/** Saves a visitor's message, then files it in Jira without keeping them waiting. */
export async function receiveFeedback(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  // Cloudflare counts by address for a minute. We never store the address or log it.
  const address = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const { success } = await env.FEEDBACK_LIMIT.limit({ key: address });
  if (!success) throw refusal(429, 'too-many', 'One address sent too much feedback');

  const feedback = await readBody(request, feedbackSchema);
  const saved = await saveFeedback(env.DB, feedback, new Date());
  if (!saved) throw refusal(429, 'too-many', 'The site reached its daily limit for feedback');

  waitUntil(fileFeedback(env, saved));
  return new Response(null, { status: 204 });
}

export interface RetryResult {
  filed: number;
  notFiled: number;
}

/** Tries again to file what's still waiting, because Jira was down or wasn't connected yet. */
export async function fileWaitingFeedback(env: Env, now: Date): Promise<RetryResult> {
  const sentBefore = new Date(now.getTime() - retryAfterMs);
  const waiting = await findWaitingFeedback(env.DB, sentBefore, maxFiledPerRun);
  let filed = 0;
  for (const feedback of waiting) {
    if (await fileFeedback(env, feedback)) filed += 1;
  }
  return { filed, notFiled: waiting.length - filed };
}

/** Answers whether there's a ticket now. A failure is logged, and the message stays in the database. */
async function fileFeedback(env: Env, feedback: SavedFeedback): Promise<boolean> {
  if (!env.JIRA_API_TOKEN) return false;
  const { id: feedbackId } = feedback;
  try {
    const ticket = await createTicket(
      env.JIRA_API,
      env.JIRA_API_TOKEN,
      ticketFor(feedback, env.SITE),
    );
    await markFiled(env.DB, feedbackId, new Date());
    console.log(JSON.stringify({ event: 'feedback-filed', feedbackId, ticket }));
    return true;
  } catch (error) {
    console.error(
      JSON.stringify({ event: 'feedback-not-filed', feedbackId, error: describeError(error) }),
    );
    return false;
  }
}
