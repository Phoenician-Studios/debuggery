import type { Rush } from '../lab/session.ts';
import { openingNight, secondNight, type Evening } from './evening.ts';

/** The evening a player makes up, to find where a design stops working. */
export interface OwnCrowd {
  people: number;
  /** Half of them are there after this many seconds. */
  halfWithinSeconds: number;
  /** One server stops at this minute. Null keeps them all running. */
  serverStopsAtMinute: number | null;
}

/**
 * The lowest and highest number the player can pick for each.
 *
 * A run has to stay under about three seconds on a phone. With the slowest designs, 20,000 people
 * take 2.4 to 3.2 seconds in Chromium with its processor slowed down four times. The fewest people
 * and the slowest arrival still leave enough buyers for a good design to meet every target.
 */
export const crowdLimits = {
  people: { min: 5000, max: 20_000 },
  halfWithinSeconds: { min: 10, max: 600 },
  serverStopsAtMinute: { min: 1, max: 59 },
};

/** The crowd of the first night, so that whatever the player changes is the only difference. */
export const firstCrowd: OwnCrowd = {
  people: 20_000,
  halfWithinSeconds: 90,
  serverStopsAtMinute: null,
};

export function eveningOf(rush: Rush<OwnCrowd>): Evening {
  if (rush === 'first') return openingNight;
  if (rush === 'second') return secondNight;
  const { people, halfWithinSeconds, serverStopsAtMinute } = rush.ownCrowd;
  return {
    seed: openingNight.seed,
    crowds: [{ atMinute: 0, people, halfWithinMinutes: halfWithinSeconds / 60 }],
    serverStopsAtMinute,
  };
}
