import type { Design } from './design.ts';
import { requestsPerServer, timings } from './timings.ts';
import type { Sample } from './simulate.ts';

/** What the player worked out before running anything, in requests a second. */
export interface Estimate {
  /** In the busiest minutes. */
  peak: number;
  perServer: number;
}

/** Nobody means more than this, and it keeps typos out of the saved session. */
export const highestEstimate = 1_000_000;

const people = 10_000;
const withinSeconds = 90;
const requestsEach = 2;
const secondsEach = timings.serverWork + timings.readMap;

/** The same sums the page shows. */
export const sums = {
  people,
  withinSeconds,
  requestsEach,
  secondsEach,
  peak: Math.round((people * requestsEach) / withinSeconds),
  perServer: Math.round(requestsPerServer / secondsEach),
};

export type Closeness = 'close' | 'too low' | 'too high';

/** Within a factor of two is close. A rough number is there to pick a size, not to be right. */
export function closeness(estimate: number, answer: number): Closeness {
  if (estimate * 2 < answer) return 'too low';
  if (estimate > answer * 2) return 'too high';
  return 'close';
}

export interface MeasuredLoad extends Estimate {
  /** How busy the servers were when each answered the most, from 0 to 1. */
  busy: number;
}

/** What one evening shows for the same two numbers. */
export function measureLoad(samples: readonly Sample[]): MeasuredLoad {
  const measured = { peak: 0, perServer: 0, busy: 0 };
  let before = 0;
  for (const { at, requests, requestsWorkedOn, serversUp, serversBusy } of samples) {
    const seconds = at - before;
    before = at;
    measured.peak = Math.max(measured.peak, requests / seconds);
    const perServer = serversUp === 0 ? 0 : requestsWorkedOn / seconds / serversUp;
    if (perServer > measured.perServer) {
      measured.perServer = perServer;
      measured.busy = serversBusy;
    }
  }
  return measured;
}

/** Why the evening's peak wasn't the sum's. Null when they're close. */
export function whyThePeakDiffers(
  { peak }: MeasuredLoad,
  { letInPerMinute }: Design,
): string | null {
  if (letInPerMinute !== null) {
    return 'With a waiting room, people come at the pace you set and not all at once.';
  }
  if (peak < sums.peak * 1.3) return null;
  return 'The sum counts two requests for everyone. Someone whose seat was taken looks again, and someone whose request failed sends it again.';
}

/** Why a server got through more or less than the sum says. Null when they're close. */
export function whyAServerDiffers({ perServer, busy }: MeasuredLoad): string | null {
  if (busy < 0.9) return 'The servers had time left, so they could have answered more.';
  if (perServer > sums.perServer * 1.25) {
    return 'Some requests don’t read the whole map from the database, and those are quicker than the sum says.';
  }
  if (perServer > sums.perServer * 0.75) return null;
  return 'They were busy the whole time. A request that waits for the database keeps its place on the server.';
}
