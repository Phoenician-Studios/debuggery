import type { z } from 'zod';
import {
  progressCatalogSchema,
  progressResetSchema,
  progressUpdateSchema,
  unknownIds,
  type ProgressUpdate,
} from '../../shared/progress.ts';
import type { Env } from './env.ts';
import { HandledError } from './handledError.ts';
import { playerRoute } from './playerRoute.ts';
import { mergeProgress, resetProgress } from './progressStore.ts';

/** Far more than every Level and Problem would take. */
const maxBodyLength = 50_000;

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

async function readBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  const body = await request.text();
  if (body.length > maxBodyLength) throw refusal(413, 'too-large', 'The body was too large');

  const { success, data } = schema.safeParse(parseJson(body));
  if (!success) throw refusal(400, 'invalid-body', 'The body had the wrong shape');
  return data;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function refusal(status: number, code: string, reason: string): HandledError {
  return new HandledError(reason, Response.json({ error: code }, { status }));
}
