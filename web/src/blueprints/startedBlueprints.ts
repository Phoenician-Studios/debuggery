import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { ticketSale } from './catalog.ts';
import { forgetSolvedBlueprints } from './solved.ts';
import { loadSession, saveSession } from './ticket-sale/savedSession.ts';
import { newSession } from './ticket-sale/session.ts';

/** The Blueprints with at least one Run saved, whether or not they were solved in the end. */
export function startedBlueprintIds(store: KeyValueStore): string[] {
  return loadSession(store).runs.length > 0 ? [ticketSale.id] : [];
}

/** Both have to go, because opening a solved session marks its Blueprint as solved again. */
export function forgetBlueprints(store: KeyValueStore): void {
  forgetSolvedBlueprints(store);
  saveSession(store, newSession);
}
