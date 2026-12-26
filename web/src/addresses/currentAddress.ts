import { useSyncExternalStore } from 'react';
import { addressOf, routeAt } from './route.ts';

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
  const behindHash = `/${hash}`;
  if (pathname === '/' || behindHash.startsWith('/#/'))
    return behindHash.replace(slashAtTheEnd, '$1');
  const page = pathname.replace(slashAtTheEnd, '$1');
  // What follows a `#` counts when it says something about the page, and most of the time it doesn't.
  const route = routeAt(page + hash);
  return route.screen === 'lost' ? page : addressOf(route);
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
