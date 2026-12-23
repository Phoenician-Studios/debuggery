import { useSyncExternalStore } from 'react';

/** The URL hash is all the routing Bug Hunt needs. */
export type Route =
  { screen: 'map'; galaxyId?: string } | { screen: 'level'; levelId: string } | { screen: 'admin' };

const levelPath = /^#\/bug-hunt\/([a-z0-9-]+)$/;
const galaxyPath = /^#\/galaxy\/([a-z0-9-]+)$/;

export const universeHref = '#/';
export const adminHref = '#/admin';
export const privacyHref = '#/privacy';

export function galaxyHref(galaxyId: string): string {
  return `#/galaxy/${galaxyId}`;
}

export function levelHref(levelId: string): string {
  return `#/bug-hunt/${levelId}`;
}

/** Anything unrecognised shows the map. */
export function parseRoute(hash: string): Route {
  if (hash === adminHref) return { screen: 'admin' };
  const levelId = levelPath.exec(hash)?.[1];
  if (levelId) return { screen: 'level', levelId };
  const galaxyId = galaxyPath.exec(hash)?.[1];
  return galaxyId ? { screen: 'map', galaxyId } : { screen: 'map' };
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** The part of the address after the #, kept up to date. */
export function useHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash);
}

export function useHashRoute(): Route {
  return parseRoute(useHash());
}
