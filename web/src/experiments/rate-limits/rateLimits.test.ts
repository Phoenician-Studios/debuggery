import { describe, expect, it } from 'vitest';
import { firstBurstAt, mostInAMinute, playBursts, type Counting } from './rateLimits.ts';

const play = (counting: Counting, gap: number, limit = 100) => {
  const seconds = playBursts({ counting, limit, gap });
  return { most: mostInAMinute(seconds), second: seconds[firstBurstAt + gap] };
};

describe('two bursts against a limit of 100 a minute', () => {
  it('both pass a fixed window when a new minute starts between them', () => {
    expect(play('fixed', 2).most).toBe(200);
    expect(play('fixed', 1).most).toBe(200);
  });

  it('never beat a sliding window', () => {
    expect(play('sliding', 2)).toEqual({ most: 100, second: { answered: 0, turnedAway: 100 } });
    expect(play('sliding', 59).most).toBe(100);
    expect(play('sliding', 60)).toEqual({ most: 100, second: { answered: 100, turnedAway: 0 } });
  });

  it('get as much from a token bucket as it refilled in between', () => {
    expect(play('bucket', 2).second).toEqual({ answered: 3, turnedAway: 97 });
    // The burst and the refill add up, so a bucket allows more than its limit in some minutes.
    expect(play('bucket', 30).most).toBe(150);
    expect(play('bucket', 60).second?.answered).toBe(100);
  });
});
