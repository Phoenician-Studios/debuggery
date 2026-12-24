import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { levelListHref, parseRoute, universeHref } from '../bug-hunt/useHashRoute.ts';

export type BugHuntView = 'galaxy' | 'list';

export const lastViewKey = 'debuggery.bug-hunt.view';

export const viewHrefs: Record<BugHuntView, string> = {
  galaxy: universeHref,
  list: levelListHref,
};

/** The view an address shows, or undefined when it's neither. */
export function viewAt(address: string): BugHuntView | undefined {
  const { screen } = parseRoute(address);
  if (screen === 'list') return 'list';
  return screen === 'map' ? 'galaxy' : undefined;
}

/** How this browser last looked at Bug Hunt. The galaxy comes first. */
export function loadLastView(store: KeyValueStore): BugHuntView {
  return store.getItem(lastViewKey) === 'list' ? 'list' : 'galaxy';
}

export function saveLastView(store: KeyValueStore, view: BugHuntView): void {
  store.setItem(lastViewKey, view);
}
