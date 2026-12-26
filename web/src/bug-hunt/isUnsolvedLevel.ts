import { loadBestScores, type KeyValueStore } from './progress.ts';
import { parseRoute } from './useHashRoute.ts';

/** Whether an address is a Level the player hasn't solved. A round starts over once they leave. */
export function isUnsolvedLevel(address: string, store: KeyValueStore): boolean {
  const route = parseRoute(address);
  return route.screen === 'level' && loadBestScores(store)[route.levelId] === undefined;
}
