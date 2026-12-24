import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { loadSession, saveSession } from './lab/savedSession.ts';
import { newSession } from './lab/session.ts';
import { forgetSolvedBlueprints } from './solved.ts';
import { ticketSaleFormat } from './ticket-sale/sessionFormat.ts';

const formats = [ticketSaleFormat];

/** The Blueprints with at least one Run saved, whether or not they were solved in the end. */
export function startedBlueprintIds(store: KeyValueStore): string[] {
  return formats.filter((format) => loadSession(store, format).runs.length > 0).map(({ id }) => id);
}

/** Both have to go, because opening a solved session marks its Blueprint as solved again. */
export function forgetBlueprints(store: KeyValueStore): void {
  forgetSolvedBlueprints(store);
  for (const format of formats) saveSession(store, format, newSession(format.firstDesign));
}
