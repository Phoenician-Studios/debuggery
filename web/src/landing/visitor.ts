import type { Player } from '../account/session.ts';
import { hasPlayed } from '../continue/hasPlayed.ts';
import type { ClearableStore } from '../storage/store.ts';

/** Who the landing page leads on: to the first bug, back to what they were doing, or nowhere. */
export type Visitor = 'new' | 'returning' | 'blocked';

export function visitorOf(store: ClearableStore, player: Player | null): Visitor {
  if (player?.standing === 'blocked') return 'blocked';
  return hasPlayed(store) ? 'returning' : 'new';
}
