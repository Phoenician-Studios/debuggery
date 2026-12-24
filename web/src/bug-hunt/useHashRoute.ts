import { useSyncExternalStore } from 'react';

/** Where in Bug Hunt the player is, read from the URL's hash. */
export type Route =
  | { screen: 'map'; galaxyId?: string }
  | { screen: 'list' }
  | { screen: 'level'; levelId: string }
  | { screen: 'incident'; incidentId: string }
  | { screen: 'review'; reviewId: string }
  | { screen: 'admin' }
  | { screen: 'lost' };

const levelPath = /^#\/bug-hunt\/([a-z0-9-]+)$/;
const incidentPath = /^#\/incidents\/([a-z0-9-]+)$/;
const reviewPath = /^#\/reviews\/([a-z0-9-]+)$/;
const galaxyPath = /^#\/galaxy\/([a-z0-9-]+)$/;

export const homeHref = '#/';
export const universeHref = '#/bug-hunt';
/** Every Level in a list. Its filters come after a question mark. */
export const levelListHref = '#/bugs';
export const incidentsHref = '#/incidents';
export const reviewsHref = '#/reviews';
export const adminHref = '#/admin';
export const privacyHref = '#/privacy';

export function galaxyHref(galaxyId: string): string {
  return `#/galaxy/${galaxyId}`;
}

export function levelHref(levelId: string): string {
  return `#/bug-hunt/${levelId}`;
}

export function incidentHref(incidentId: string): string {
  return `#/incidents/${incidentId}`;
}

export function reviewHref(reviewId: string): string {
  return `${reviewsHref}/${reviewId}`;
}

/** An address that leads nowhere is `lost`, which has a page of its own. */
export function parseRoute(hash: string): Route {
  if (hash.split('?')[0] === levelListHref) return { screen: 'list' };
  if (hash === adminHref) return { screen: 'admin' };
  const levelId = levelPath.exec(hash)?.[1];
  if (levelId) return { screen: 'level', levelId };
  const incidentId = incidentPath.exec(hash)?.[1];
  if (incidentId) return { screen: 'incident', incidentId };
  const reviewId = reviewPath.exec(hash)?.[1];
  if (reviewId) return { screen: 'review', reviewId };
  const galaxyId = galaxyPath.exec(hash)?.[1];
  if (galaxyId) return { screen: 'map', galaxyId };
  return hash === universeHref ? { screen: 'map' } : { screen: 'lost' };
}

export function isHome(hash: string): boolean {
  return ['', '#', homeHref].includes(hash);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** The part of the address after the #, kept up to date. */
export function useHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash);
}

/** Changes the address without adding a step for the Back button. */
export function replaceHash(hash: string): void {
  window.history.replaceState(window.history.state, '', hash);
  // The browser stays quiet about this kind of change, so tell `useHash` ourselves.
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

export function useHashRoute(): Route {
  return parseRoute(useHash());
}
