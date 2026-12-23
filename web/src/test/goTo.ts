import { act } from '@testing-library/react';

/** Follows a link the way the browser would, since jsdom fires hashchange too late to await. */
export function goTo(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}
