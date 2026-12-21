import { useSyncExternalStore } from 'react';

/** Bug Hunt has two screens, so the URL hash is all the routing it needs: #/bug-hunt/<id>. */
export type Route = { screen: 'level-list' } | { screen: 'level'; levelId: string };

const levelPath = /^#\/bug-hunt\/([a-z0-9-]+)$/;

export function levelHref(levelId: string): string {
  return `#/bug-hunt/${levelId}`;
}

export const levelListHref = '#/';

export function parseRoute(hash: string): Route {
  const match = levelPath.exec(hash);
  return match?.[1] ? { screen: 'level', levelId: match[1] } : { screen: 'level-list' };
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export function useHashRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return parseRoute(hash);
}
