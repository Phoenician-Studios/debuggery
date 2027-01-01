import { z } from 'zod/mini';
import {
  progressCatalogSchema,
  savedProgressSchema,
  syncAnswerSchema,
  type ProgressCatalog,
  type ProgressUpdate,
  type SavedProgress,
  type SyncAnswer,
} from '../../../shared/progress.ts';

/** The session ended, so there's no point in trying again until the player signs in. */
export class SignedOutError extends Error {
  override name = 'SignedOutError';
}

/** An admin has blocked the account since this page found out who is signed in. */
export class BlockedError extends Error {
  override name = 'BlockedError';
}

export interface ProgressApi {
  catalog: () => Promise<ProgressCatalog>;
  sync: (update: ProgressUpdate) => Promise<SyncAnswer>;
  reset: (resetId: string) => Promise<SavedProgress>;
}

const blockedSchema = z.object({ error: z.literal('blocked') });

export const progressApi: ProgressApi = {
  catalog: async () => progressCatalogSchema.parse(await readJson('/progress-catalog.json')),
  sync: async (update) =>
    syncAnswerSchema.parse(
      await readJson('/api/progress', { method: 'POST', body: JSON.stringify(update) }),
    ),
  reset: async (resetId) =>
    savedProgressSchema.parse(
      await readJson('/api/progress/reset', { method: 'POST', body: JSON.stringify({ resetId }) }),
    ),
};

async function readJson(path: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(path, init);
  if (response.status === 401) throw new SignedOutError('The session has ended');
  if (await isAboutBlock(response)) throw new BlockedError('The account is blocked');
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}

/** Others refuse requests with the same status, such as Cloudflare when it takes us for a robot. */
async function isAboutBlock(response: Response): Promise<boolean> {
  if (response.status !== 403) return false;
  const body: unknown = await response.json().catch(() => null);
  return blockedSchema.safeParse(body).success;
}
