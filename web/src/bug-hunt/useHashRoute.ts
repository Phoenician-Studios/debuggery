import { useSyncExternalStore } from 'react';
import { routeAt } from '../addresses/route.ts';

/** Where in Bug Hunt the player is, read from the address. */
export type Route =
  | { screen: 'map'; galaxyId?: string }
  | { screen: 'list' }
  | { screen: 'level'; levelId: string }
  | { screen: 'incident'; incidentId: string }
  | { screen: 'review'; reviewId: string }
  | { screen: 'admin' }
  | { screen: 'lost' };

/**
 * Links start from the root of the site. A bare `#/...` would stay on the page it's on, and not
 * every page is the root.
 */
export const homeHref = '/#/';
export const universeHref = '/#/bug-hunt';
/** Every Level in a list. Its filters come after a question mark. */
export const levelListHref = '/#/bugs';
export const incidentsHref = '/#/incidents';
export const reviewsHref = '/#/reviews';
export const adminHref = '/#/admin';
export const privacyHref = '/#/privacy';

export function galaxyHref(galaxyId: string): string {
  return `/#/galaxy/${galaxyId}`;
}

export function levelHref(levelId: string): string {
  return `/#/bug-hunt/${levelId}`;
}

export function incidentHref(incidentId: string): string {
  return `/#/incidents/${incidentId}`;
}

export function reviewHref(reviewId: string): string {
  return `${reviewsHref}/${reviewId}`;
}

/** An address that leads nowhere is `lost`, which has a page of its own. */
export function parseRoute(address: string): Route {
  const route = routeAt(address);
  switch (route.screen) {
    case 'map':
    case 'list':
    case 'level':
    case 'incident':
    case 'review':
    case 'admin':
      return route;
    default:
      return { screen: 'lost' };
  }
}

export function isHome(address: string): boolean {
  return routeAt(address).screen === 'home';
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** A slash at the end of an address, unless that's all there is to it. A filter can follow it. */
const slashAtTheEnd = /^([^?]*[^?#])\/(?=\?|$)/;

/**
 * The address the visitor is at, in the form our links have: `/#/bugs`, `/lessons/java-arrays`, or `/`
 * for the home page.
 */
export function currentAddress(): string {
  const { pathname, hash } = window.location;
  const address = pathname === '/' || /^#\//.test(hash) ? `/${hash}` : pathname;
  return address.replace(slashAtTheEnd, '$1');
}

/** The current address, kept up to date. A page that the build writes gives its own to start from. */
export function useAddress(builtAddress?: string): string {
  return useSyncExternalStore(subscribe, currentAddress, () => builtAddress ?? currentAddress());
}

/** Goes to a page as a link would, with a step for the Back button. */
export function openAddress(address: string): void {
  window.location.href = address;
}

/** Changes the address without adding a step for the Back button. */
export function replaceAddress(address: string): void {
  window.history.replaceState(window.history.state, '', address);
  // The browser stays quiet about this kind of change, so tell `useAddress` ourselves.
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

export function useHashRoute(): Route {
  return parseRoute(useAddress());
}
