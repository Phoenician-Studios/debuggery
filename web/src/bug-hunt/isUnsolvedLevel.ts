import { loadBestScores } from '../best-scores/bestScores.ts';
import type { KeyValueStore } from '../storage/store.ts';
import { routeAt } from '../addresses/route.ts';

/** Whether an address is a Level the player hasn't solved. A round starts over once they leave. */
export function isUnsolvedLevel(address: string, store: KeyValueStore): boolean {
  const route = routeAt(address);
  return route.screen === 'level' && loadBestScores(store)[route.levelId] === undefined;
}
