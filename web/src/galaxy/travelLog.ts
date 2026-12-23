import { z } from 'zod/mini';
import type { KeyValueStore } from '../bug-hunt/progress.ts';

export const travelLogKey = 'debuggery.travel-log';

const travelLogSchema = z.object({
  /** Galaxies the player has earned a way into. */
  unlockedIds: z.array(z.string()),
  /**
   * Opens every galaxy that has Levels. It's a convenience for reviewing them, not a
   * permission: the site is static and every Level already ships to every browser.
   */
  isAdmin: z.boolean(),
});

export type TravelLog = Readonly<z.infer<typeof travelLogSchema>>;

const emptyLog: TravelLog = { unlockedIds: [], isAdmin: false };

/** What this browser remembers. Unreadable or tampered data counts as a fresh start. */
export function loadTravelLog(store: KeyValueStore): TravelLog {
  try {
    const parsed = travelLogSchema.safeParse(JSON.parse(store.getItem(travelLogKey) ?? 'null'));
    return parsed.success ? parsed.data : emptyLog;
  } catch {
    return emptyLog;
  }
}

/** Saves for next time. If storage is full or blocked, the log only lasts for this visit. */
export function persistTravelLog(store: KeyValueStore, log: TravelLog): void {
  try {
    store.setItem(travelLogKey, JSON.stringify(log));
  } catch {
    // The log in memory is still right for this visit.
  }
}

export function withUnlocked(log: TravelLog, galaxyIds: readonly string[]): TravelLog {
  return { ...log, unlockedIds: [...new Set([...log.unlockedIds, ...galaxyIds])] };
}
