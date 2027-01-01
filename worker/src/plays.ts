import { isPlayable, playCatalogSchema, playSchema } from '../../shared/plays.ts';
import { addActivity } from './activityStore.ts';
import { findCurrentSession } from './currentSession.ts';
import type { Env } from './env.ts';
import { refusal } from './handledError.ts';
import { limitAddress } from './limits.ts';
import { addPlay } from './playStore.ts';
import { readBody } from './readBody.ts';
import { requireSameOrigin } from './sameOrigin.ts';

/**
 * Adds one to today's count of starts or solves for something on the site. When somebody is signed
 * in, their account keeps it too.
 */
export async function countPlay(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  await limitAddress(request, env.PLAYS_LIMIT);

  const play = await readBody(request, playSchema);
  const file = await env.ASSETS.fetch(new URL('/progress-catalog.json', request.url));
  if (!isPlayable(play.item, playCatalogSchema.parse(await file.json()))) {
    throw refusal(400, 'unknown-id', 'The play named something the site does not have');
  }
  const now = new Date();
  await addPlay(env.DB, play, now);
  const session = await findCurrentSession(request, env);
  if (session) await addActivity(env.DB, session.player.id, play, now);
  return new Response(null, { status: 204 });
}
