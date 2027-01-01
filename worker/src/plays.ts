import { isPlayable, playCatalogSchema, playSchema, type Play } from '../../shared/plays.ts';
import { addActivity } from './activityStore.ts';
import { findCurrentSession } from './currentSession.ts';
import type { Env } from './env.ts';
import { refusal } from './handledError.ts';
import { limitAddress } from './limits.ts';
import { notingRefusals } from './notingRefusals.ts';
import { addPlay } from './playStore.ts';
import { readBody } from './readBody.ts';
import { requireStanding } from './requireStanding.ts';
import { requireSameOrigin } from './sameOrigin.ts';

/**
 * Adds one to today's count of starts or solves for something on the site. When somebody is signed
 * in, their account keeps it too.
 */
export async function countPlay(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  // Not the account's doing, because others can share its address.
  await limitAddress(request, env.PLAYS_LIMIT);

  const session = await findCurrentSession(request, env);
  const now = new Date();
  if (!session) {
    await addPlay(env.DB, await readPlay(request, env), now);
  } else {
    requireStanding(session, ['active', 'read-only']);
    const { id } = session.player;
    const play = await notingRefusals(env, id, () => readPlay(request, env));
    await addPlay(env.DB, play, now);
    await addActivity(env.DB, id, play, now);
  }
  return new Response(null, { status: 204 });
}

async function readPlay(request: Request, env: Env): Promise<Play> {
  const play = await readBody(request, playSchema);
  const file = await env.ASSETS.fetch(new URL('/progress-catalog.json', request.url));
  if (!isPlayable(play.item, playCatalogSchema.parse(await file.json()))) {
    throw refusal(400, 'unknown-id', 'The play named something the site does not have');
  }
  return play;
}
