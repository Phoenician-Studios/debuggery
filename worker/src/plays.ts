import { isPlayable, playCatalogSchema, playSchema, type Play } from '../../shared/plays.ts';
import { addActivity } from './activityStore.ts';
import type { Env } from './env.ts';
import { refusal } from './handledError.ts';
import { playerRoute } from './playerRoute.ts';
import { addPlay } from './playStore.ts';
import { readBody } from './readBody.ts';

/**
 * Adds one to today's count of starts or solves for something on the site. The player's account
 * keeps when it did that first.
 */
export const countPlay = playerRoute(['active', 'read-only'], async (request, env, { player }) => {
  const play = await readPlay(request, env);
  const now = new Date();
  await addPlay(env.DB, play, now);
  await addActivity(env.DB, player.id, play, now);
  return new Response(null, { status: 204 });
});

async function readPlay(request: Request, env: Env): Promise<Play> {
  const play = await readBody(request, playSchema);
  const file = await env.ASSETS.fetch(new URL('/progress-catalog.json', request.url));
  if (!isPlayable(play.item, playCatalogSchema.parse(await file.json()))) {
    throw refusal(400, 'unknown-id', 'The play named something the site does not have');
  }
  return play;
}
