import { act } from '@testing-library/react';

/** Follows a link the way the browser would, since jsdom fires hashchange too late to await. */
export function goTo(address: string) {
  act(() => {
    // jsdom can't go to an address without a `#`, because that loads the page again.
    window.location.href = address || '/#/';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}
