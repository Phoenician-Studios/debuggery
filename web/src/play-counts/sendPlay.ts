import type { Play } from '../../../shared/plays.ts';

/** Adds one to the site's daily totals. Nobody needs to know when it doesn't work. */
export async function sendPlay(play: Play): Promise<void> {
  // Our own checks drive a browser, and they aren't players.
  if (navigator.webdriver) return;
  try {
    await fetch('/api/plays', {
      method: 'POST',
      body: JSON.stringify(play),
      // The totals aren't about anyone, so the API doesn't get to see who is signed in.
      credentials: 'omit',
      // Somebody may solve a bug and leave right away.
      keepalive: true,
    });
  } catch {
    // Blocked or offline. The play isn't counted, and the page is none the worse.
  }
}
