import { z } from 'zod/mini';
import type { Player } from '../account/session.ts';
import type { KeyValueStore } from '../bug-hunt/progress.ts';

export const syncRecordKey = 'debuggery.sync';

const syncRecordSchema = z.object({
  playerId: z.number(),
  signedUpAt: z.string(),
  /**
   * The player's last reset at the last sync, or null before the first one. When the account has
   * another, a different device has reset.
   */
  lastResetId: z.nullable(z.string()),
  isSignedIn: z.boolean(),
  /** Set while the player has reset here and the API hasn't confirmed it. */
  pendingResetId: z.nullable(z.string()),
});

/** What this browser remembers about the account it last synced with. */
export type SyncRecord = Readonly<z.infer<typeof syncRecordSchema>>;

export function loadSyncRecord(store: KeyValueStore): SyncRecord | null {
  try {
    const parsed = syncRecordSchema.safeParse(JSON.parse(store.getItem(syncRecordKey) ?? 'null'));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Which account a record is about. The same player can delete one and make another. */
export type AccountRef = Pick<Player, 'id' | 'signedUpAt'>;

export function isSameRecord(a: SyncRecord | null, b: SyncRecord | null): boolean {
  if (!a || !b) return a === b;
  return (
    a.playerId === b.playerId &&
    a.signedUpAt === b.signedUpAt &&
    a.lastResetId === b.lastResetId &&
    a.isSignedIn === b.isSignedIn &&
    a.pendingResetId === b.pendingResetId
  );
}

export function saveSyncRecord(store: KeyValueStore, record: SyncRecord): void {
  try {
    store.setItem(syncRecordKey, JSON.stringify(record));
  } catch {
    // Without a record the next sync only adds progress, which is safe.
  }
}

/**
 * Notes that the player reset here, so their account is cleared at the next sync. The player is
 * null while the API hasn't said who is signed in. Then it goes by the last sync, and does
 * nothing after a sign-out, when a reset is about this browser only.
 */
export function noteReset(store: KeyValueStore, account: AccountRef | null): void {
  const record = loadSyncRecord(store);
  const waiting = () => ({ isSignedIn: true, pendingResetId: crypto.randomUUID() });
  const isAboutRecord =
    account === null
      ? record?.isSignedIn
      : record?.playerId === account.id && record.signedUpAt === account.signedUpAt;
  if (record && isAboutRecord) {
    saveSyncRecord(store, { ...record, ...waiting() });
  } else if (account !== null) {
    const { id: playerId, signedUpAt } = account;
    saveSyncRecord(store, { playerId, signedUpAt, lastResetId: null, ...waiting() });
  }
}

/** Changes the record if there is one. */
export function updateSyncRecord(store: KeyValueStore, change: Partial<SyncRecord>): void {
  const record = loadSyncRecord(store);
  if (record) saveSyncRecord(store, { ...record, ...change });
}
