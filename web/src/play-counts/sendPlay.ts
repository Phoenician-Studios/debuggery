import type { Play } from '../../../shared/plays.ts';
import { sendQuietly } from '../sendQuietly.ts';

/** Adds one to the site's daily totals, and to what the account has done if somebody is signed in. */
export function sendPlay(play: Play): Promise<void> {
  return sendQuietly('/api/plays', play, 'same-origin');
}
