import { z } from 'zod/mini';
import type { KeyValueStore } from '../bug-hunt/progress.ts';

export const travelLogKey = 'debuggery.travel-log';

/**
 * Galaxies used to be locked, and this browser and the player's account remember which ones were
 * opened. Every galaxy is open now, so nothing depends on it. It's only carried along.
 */
const travelLogSchema = z.object({
  unlockedIds: z.array(z.string()),
});

export type TravelLog = Readonly<z.infer<typeof travelLogSchema>>;

const emptyLog: TravelLog = { unlockedIds: [] };

/** What this browser remembers. Unreadable or tampered data counts as a fresh start. */
export function loadTravelLog(store: KeyValueStore): TravelLog {
  try {
    const parsed = travelLogSchema.safeParse(JSON.parse(store.getItem(travelLogKey) ?? 'null'));
    return parsed.success ? parsed.data : emptyLog;
  } catch {
    return emptyLog;
  }
}

/**
 * Versions with locks also kept whether the admin view was on, and ignore a log that doesn't say.
 * One of them can still be open in another tab, or come back with a rollback.
 */
const fieldsForOlderVersions = { isAdmin: false };

/** Saves for next time. If storage is full or blocked, the log only lasts for this visit. */
export function persistTravelLog(store: KeyValueStore, log: TravelLog): void {
  try {
    store.setItem(travelLogKey, JSON.stringify({ ...log, ...fieldsForOlderVersions }));
  } catch {
    // The log in memory is still right for this visit.
  }
}

export function withUnlocked(log: TravelLog, galaxyIds: readonly string[]): TravelLog {
  return { ...log, unlockedIds: [...new Set([...log.unlockedIds, ...galaxyIds])] };
}
