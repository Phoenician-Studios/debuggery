import type { ClearableStore } from '../bug-hunt/progress.ts';
import { scoredChoiceKey } from '../bug-hunt/scoredChoice.ts';
import { languageKey } from '../dsa/savedLanguage.ts';
import { subjectsKey } from '../interview-practice/selfMarks.ts';
import { depthKey } from '../learn/chosenDepth.ts';
import { lastViewKey } from '../level-list/lastView.ts';
import { declinedKey } from '../next-step/invitation.ts';
import { countedKeys } from '../play-counts/countPlay.ts';
import { syncRecordKey } from '../progress-sync/syncRecord.ts';
import { briefWidthKey } from '../workspace/briefWidth.ts';

/** What every key of ours starts with. Anything else on this address isn't ours to delete. */
const ownPrefix = 'debuggery.';

/**
 * What a reset leaves alone. Everything else goes, so new progress needs nothing here, and a new
 * setting is forgotten until it's added. Bookkeeping has to be added, because it's what keeps
 * deleted progress from coming back. ADR 0044 has the reasons.
 */
const keptKeys: ReadonlySet<string> = new Set([
  // How the player likes the site.
  scoredChoiceKey,
  lastViewKey,
  languageKey,
  depthKey,
  subjectsKey,
  briefWidthKey,
  // They said no to signing in.
  declinedKey,
  // The reset the player's account still has to hear about.
  syncRecordKey,
  // What this browser has counted, so that solving it again doesn't count twice.
  ...Object.values(countedKeys),
]);

/** Deletes everything the player has done and written in this browser. It can't be undone. */
export function resetPlayerProgress(store: ClearableStore): void {
  const deleted = store.keys().filter((key) => key.startsWith(ownPrefix) && !keptKeys.has(key));
  for (const key of deleted) store.removeItem(key);
}
