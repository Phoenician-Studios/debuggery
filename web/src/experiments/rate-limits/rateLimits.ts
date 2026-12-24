import type { Arrivals } from '../describeArrivals.ts';

export type Counting = 'fixed' | 'sliding' | 'bucket';

export interface LimitSettings {
  counting: Counting;
  /** Requests a minute. Each burst has as many. */
  limit: number;
  /** Seconds between the two bursts. */
  gap: number;
}

export const limits = { limit: { min: 10, max: 1000 }, gap: { min: 1, max: 60 } };

const minute = 60;
/** Just before the clock starts a new minute. */
export const firstBurstAt = 59;
export const playedSeconds = 2 * minute;

/** Says whether a request at this second may go through, and remembers it if so. */
type Limiter = (at: number) => boolean;

/** Counts from zero in every minute on the clock. */
function fixedWindow(limit: number): Limiter {
  let current = -1;
  let used = 0;
  return (at) => {
    const window = Math.floor(at / minute);
    if (window !== current) [current, used] = [window, 0];
    if (used >= limit) return false;
    used += 1;
    return true;
  };
}

/** Keeps the time of every request, and counts the ones from the last 60 seconds. */
function slidingWindow(limit: number): Limiter {
  let times: number[] = [];
  return (at) => {
    times = times.filter((time) => time > at - minute);
    if (times.length >= limit) return false;
    times.push(at);
    return true;
  };
}

/** Starts full, and gets its tokens back evenly over a minute. */
function tokenBucket(limit: number): Limiter {
  let tokens = limit;
  let lastSeen = 0;
  return (at) => {
    tokens = Math.min(limit, tokens + ((at - lastSeen) * limit) / minute);
    lastSeen = at;
    if (tokens < 1) return false;
    tokens -= 1;
    return true;
  };
}

const limiters: Record<Counting, (limit: number) => Limiter> = {
  fixed: fixedWindow,
  sliding: slidingWindow,
  bucket: tokenBucket,
};

/** Two bursts of requests against one limit, second by second. */
export function playBursts({ counting, limit, gap }: LimitSettings): Arrivals[] {
  const allows = limiters[counting](limit);
  return Array.from({ length: playedSeconds }, (_, at) => {
    const isBurst = at === firstBurstAt || at === firstBurstAt + gap;
    const answered = isBurst ? Array.from({ length: limit }, () => allows(at)).filter(Boolean) : [];
    return { answered: answered.length, turnedAway: isBurst ? limit - answered.length : 0 };
  });
}

/** The most requests that got through in any 60 seconds, wherever they start. */
export function mostInAMinute(seconds: readonly Arrivals[]): number {
  const passedFrom = (start: number) =>
    seconds.slice(start, start + minute).reduce((sum, { answered }) => sum + answered, 0);
  return Math.max(...seconds.map((_, start) => passedFrom(start)));
}
