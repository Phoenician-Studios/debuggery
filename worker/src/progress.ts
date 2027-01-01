import {
  progressCatalogSchema,
  progressResetSchema,
  progressUpdateSchema,
  unknownIds,
  type ProgressUpdate,
  type SyncAnswer,
} from '../../shared/progress.ts';
import type { Env } from './env.ts';
import { refusal } from './handledError.ts';
import { playerRoute } from './playerRoute.ts';
import { mergeProgress, readProgress, resetProgress } from './progressStore.ts';
import { readBody } from './readBody.ts';

/** Saves what a browser has and answers with everything saved, so one request does both ways. */
export const syncProgress = playerRoute(
  ['active', 'read-only'],
  async (request, env, { player, standing }) => {
    const update = await readUpdate(request, env);
    const saved =
      standing === 'read-only'
        ? await readProgress(env.DB, player.id)
        : await mergeProgress(env.DB, player.id, update);
    return Response.json({ ...saved, standing } satisfies SyncAnswer);
  },
);

export const clearProgress = playerRoute(
  ['active', 'read-only'],
  async (request, env, { player }) => {
    const { resetId } = await readBody(request, progressResetSchema);
    return Response.json(await resetProgress(env.DB, player.id, resetId));
  },
);

async function readUpdate(request: Request, env: Env): Promise<ProgressUpdate> {
  const update = await readBody(request, progressUpdateSchema);
  const file = await env.ASSETS.fetch(new URL('/progress-catalog.json', request.url));
  const catalog = progressCatalogSchema.parse(await file.json());
  if (unknownIds(update, catalog).length > 0) {
    throw refusal(400, 'unknown-id', 'The progress named something the site does not have');
  }
  return update;
}
