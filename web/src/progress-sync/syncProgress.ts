import type { Standing } from '../../../shared/standing.ts';
import type { KeyValueStore } from '../storage/store.ts';
import { addProgress, onlyKnown, readProgress, replaceProgress } from './browserProgress.ts';
import type { ProgressApi } from './progressApi.ts';
import { isSameRecord, loadSyncRecord, saveSyncRecord, type AccountRef } from './syncRecord.ts';

/**
 * Brings this browser and the player's account to the same progress. For each Level the higher
 * score wins, unless the player has reset since: then whatever came before the reset goes. Answers
 * what the account may do now, because an admin can have changed that.
 */
export async function syncProgress(
  store: KeyValueStore,
  api: ProgressApi,
  account: AccountRef,
): Promise<Standing> {
  const catalog = await api.catalog();
  const lastResetId = await sendPendingReset(store, api, account);

  const recordBefore = loadSyncRecord(store);
  const saved = await api.sync({ ...onlyKnown(readProgress(store), catalog), lastResetId });

  // A changed record means this or another tab has reset, synced or signed out since the request
  // went off. The answer may hold scores from before a reset, so ask again.
  if (!isSameRecord(recordBefore, loadSyncRecord(store))) {
    return syncProgress(store, api, account);
  }

  if (lastResetId !== null && saved.lastResetId !== lastResetId) replaceProgress(store, saved);
  else addProgress(store, saved);
  rememberPlayer(store, account, saved.lastResetId);
  return saved.standing;
}

/** Returns the last reset this browser knows of for the player, or null if it's never synced. */
async function sendPendingReset(
  store: KeyValueStore,
  api: ProgressApi,
  account: AccountRef,
): Promise<string | null> {
  const record = loadSyncRecord(store);
  if (record?.playerId !== account.id) {
    // Saved before syncing, so that a reset in the meantime is noted as this player's.
    rememberPlayer(store, account, null);
    return null;
  }
  if (record.signedUpAt !== account.signedUpAt) {
    // The player deleted the account this was about, so a reset still waiting is void. The old id
    // stays, because it marks the progress here as out of date.
    rememberPlayer(store, account, record.lastResetId);
    return record.lastResetId;
  }
  if (record.pendingResetId === null) return record.lastResetId;
  await api.reset(record.pendingResetId);
  // The player may have reset again in the meantime.
  if (loadSyncRecord(store)?.pendingResetId !== record.pendingResetId) {
    return sendPendingReset(store, api, account);
  }
  // Not the id in the answer: if another device has reset since, the progress here is out of date
  // and the sync that follows has to find that out.
  rememberPlayer(store, account, record.pendingResetId);
  return record.pendingResetId;
}

function rememberPlayer(
  store: KeyValueStore,
  { id: playerId, signedUpAt }: AccountRef,
  lastResetId: string | null,
) {
  saveSyncRecord(store, {
    playerId,
    signedUpAt,
    lastResetId,
    isSignedIn: true,
    pendingResetId: null,
  });
}
