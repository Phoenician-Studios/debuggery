import {
  progressCatalogSchema,
  savedProgressSchema,
  type ProgressCatalog,
  type ProgressUpdate,
  type SavedProgress,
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
  sync: (update: ProgressUpdate) => Promise<SavedProgress>;
  reset: (resetId: string) => Promise<SavedProgress>;
}

export const progressApi: ProgressApi = {
  catalog: async () => progressCatalogSchema.parse(await readJson('/progress-catalog.json')),
  sync: async (update) =>
    savedProgressSchema.parse(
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
  if (response.status === 403) throw new BlockedError('The account is blocked');
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}
