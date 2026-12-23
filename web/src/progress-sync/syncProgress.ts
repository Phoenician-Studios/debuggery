import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { addProgress, onlyKnown, readProgress, replaceProgress } from './browserProgress.ts';
import type { ProgressApi } from './progressApi.ts';
import { loadSyncRecord, saveSyncRecord } from './syncRecord.ts';

/**
 * Brings this browser and the player's account to the same progress. For each Level the higher
 * score wins, unless the player has reset since: then whatever came before the reset goes.
 */
export async function syncProgress(
  store: KeyValueStore,
  api: ProgressApi,
  playerId: number,
): Promise<void> {
  const catalog = await api.catalog();
  const resetCount = await sendPendingReset(store, api, playerId);

  const saved = await api.sync({ ...onlyKnown(readProgress(store), catalog), resetCount });

  // The player may have reset while that was on its way, which makes the answer out of date.
  if (loadSyncRecord(store)?.isResetPending) return syncProgress(store, api, playerId);

  if (resetCount !== null && saved.resetCount > resetCount) replaceProgress(store, saved);
  else addProgress(store, saved);
  rememberPlayer(store, playerId, saved.resetCount);
}

/** Returns the reset count this browser last saw for the player, or null if it's never synced. */
async function sendPendingReset(
  store: KeyValueStore,
  api: ProgressApi,
  playerId: number,
): Promise<number | null> {
  const record = loadSyncRecord(store);
  if (record?.playerId !== playerId) {
    // Saved before syncing, so that a reset in the meantime is noted as this player's.
    rememberPlayer(store, playerId, null);
    return null;
  }
  if (!record.isResetPending) return record.resetCount;
  const { resetCount } = await api.reset();
  rememberPlayer(store, playerId, resetCount);
  return resetCount;
}

function rememberPlayer(store: KeyValueStore, playerId: number, resetCount: number | null) {
  saveSyncRecord(store, { playerId, resetCount, isSignedIn: true, isResetPending: false });
}
