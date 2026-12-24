import {
  progressCatalogSchema,
  progressResetSchema,
  progressUpdateSchema,
  unknownIds,
  type ProgressUpdate,
} from '../../shared/progress.ts';
import type { Env } from './env.ts';
import { refusal } from './handledError.ts';
import { playerRoute } from './playerRoute.ts';
import { mergeProgress, resetProgress } from './progressStore.ts';
import { readBody } from './readBody.ts';

/** Saves what a browser has and answers with everything saved, so one request does both ways. */
export const syncProgress = playerRoute(async (request, env, player) => {
  const update = await readUpdate(request, env);
  return Response.json(await mergeProgress(env.DB, player.githubId, update));
});

export const clearProgress = playerRoute(async (request, env, player) => {
  const { resetId } = await readBody(request, progressResetSchema);
  return Response.json(await resetProgress(env.DB, player.githubId, resetId));
});

async function readUpdate(request: Request, env: Env): Promise<ProgressUpdate> {
  const update = await readBody(request, progressUpdateSchema);
  const file = await env.ASSETS.fetch(new URL('/progress-catalog.json', request.url));
  const catalog = progressCatalogSchema.parse(await file.json());
  if (unknownIds(update, catalog).length > 0) {
    throw refusal(400, 'unknown-id', 'The progress named something the site does not have');
  }
  return update;
}
