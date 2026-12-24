import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { forgetSession, loadSession } from './lab/savedSession.ts';
import { orderConfirmationsFormat } from './order-confirmations/sessionFormat.ts';
import { shortLinksFormat } from './short-links/sessionFormat.ts';
import { forgetSolvedBlueprints } from './solved.ts';
import { ticketSaleFormat } from './ticket-sale/sessionFormat.ts';

/** The Blueprints with at least one Run saved, whether or not they were solved in the end. */
export function startedBlueprintIds(store: KeyValueStore): string[] {
  const sessions = [
    { id: ticketSaleFormat.id, ...loadSession(store, ticketSaleFormat) },
    { id: shortLinksFormat.id, ...loadSession(store, shortLinksFormat) },
    { id: orderConfirmationsFormat.id, ...loadSession(store, orderConfirmationsFormat) },
  ];
  return sessions.filter(({ runs }) => runs.length > 0).map(({ id }) => id);
}

/** Both have to go, because opening a solved session marks its Blueprint as solved again. */
export function forgetBlueprints(store: KeyValueStore): void {
  forgetSolvedBlueprints(store);
  forgetSession(store, ticketSaleFormat);
  forgetSession(store, shortLinksFormat);
  forgetSession(store, orderConfirmationsFormat);
}
