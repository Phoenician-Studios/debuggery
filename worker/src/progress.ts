import {
  progressCatalogSchema,
  progressUpdateSchema,
  unknownIds,
  type ProgressUpdate,
} from '../../shared/progress.ts';
import { cookieNames, readCookie } from './cookies.ts';
import type { Env } from './env.ts';
import { HandledError } from './handledError.ts';
import { mergeProgress, resetProgress } from './progressStore.ts';
import { requireSameOrigin } from './sameOrigin.ts';
import { findSession, type Player } from './sessions.ts';

/** Far more than every Level and Problem would take. */
const maxBodyLength = 50_000;

/** Saves what a browser has and answers with everything saved, so one request does both ways. */
export async function syncProgress(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  const player = await requirePlayer(request, env);
  const update = await readUpdate(request, env);
  return Response.json(await mergeProgress(env.DB, player.githubId, update));
}

export async function clearProgress(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  const player = await requirePlayer(request, env);
  return Response.json(await resetProgress(env.DB, player.githubId));
}

async function requirePlayer(request: Request, env: Env): Promise<Player> {
  const token = readCookie(request, cookieNames.session);
  const session = token ? await findSession(env.DB, token, new Date()) : null;
  if (!session) throw refusal(401, 'signed-out', 'The request had no live session');
  return session.player;
}

async function readUpdate(request: Request, env: Env): Promise<ProgressUpdate> {
  const body = await request.text();
  if (body.length > maxBodyLength) throw refusal(413, 'too-large', 'The progress was too large');

  const { success, data: update } = progressUpdateSchema.safeParse(parseJson(body));
  if (!success) throw refusal(400, 'invalid-progress', 'The progress had the wrong shape');

  const file = await env.ASSETS.fetch(new URL('/progress-catalog.json', request.url));
  const catalog = progressCatalogSchema.parse(await file.json());
  if (unknownIds(update, catalog).length > 0) {
    throw refusal(400, 'unknown-id', 'The progress named something the site does not have');
  }
  return update;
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
