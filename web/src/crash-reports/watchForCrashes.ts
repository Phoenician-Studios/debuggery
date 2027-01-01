import type { RootOptions } from 'react-dom/client';
import { collectsCrashes } from '../../../shared/crashSwitch.ts';
import { currentAddress } from '../addresses/currentAddress.ts';
import { sendQuietly } from '../sendQuietly.ts';
import { siteVersion } from '../siteVersion.ts';
import { describeCrash } from './describeCrash.ts';

/** Something that breaks on every frame would otherwise send a report for each. */
const maxPerVisit = 5;

/**
 * Counts crashes in our own code from here on, unless that's switched off. React keeps the errors its
 * boundaries catch to itself, so pass it what this returns.
 */
export function watchForCrashes(): RootOptions {
  if (!collectsCrashes) return {};
  const report = crashReporter();
  window.addEventListener('error', ({ error }) => report(error));
  window.addEventListener('unhandledrejection', ({ reason }) => report(reason));
  return {
    onCaughtError: (error) => {
      // React does this itself when nobody else listens.
      console.error(error);
      report(error);
    },
  };
}

/** Sends each crash once, and gives up after a few. */
export function crashReporter(): (thrown: unknown) => void {
  const sent = new Set<string>();
  return (thrown) => {
    try {
      const crash = describeCrash(thrown, {
        origin: window.location.origin,
        address: currentAddress(),
        version: siteVersion(),
      });
      if (!crash || sent.size >= maxPerVisit) return;
      const key = `${crash.place} ${crash.name} ${crash.message}`;
      if (sent.has(key)) return;
      sent.add(key);
      // A crash isn't about anyone, so the API doesn't get to see who is signed in.
      void sendQuietly('/api/crashes', crash, 'omit');
    } catch {
      // An error in here would be reported too, and around it goes.
    }
  };
}
