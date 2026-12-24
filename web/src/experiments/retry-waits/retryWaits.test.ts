import { describe, expect, it } from 'vitest';
import {
  barCount,
  barsFor,
  callsIn,
  longestSeconds,
  playWaits,
  summarize,
  type Wait,
} from './retryWaits.ts';

const play = (wait: Wait, clients = 1000, answersPerTick = 100) =>
  summarize(playWaits({ clients, answersPerTick, wait }), clients);

describe('playWaits', () => {
  it('brings everyone back together when they wait the same time', () => {
    const ticks = playWaits({ clients: 300, answersPerTick: 100, wait: 'same' });
    const busy = ticks.flatMap((tick, index) => (callsIn(tick) > 0 ? [[index + 1, tick]] : []));
    expect(busy).toEqual([
      [10, { answered: 100, turnedAway: 200 }],
      [20, { answered: 100, turnedAway: 100 }],
      [30, { answered: 100, turnedAway: 0 }],
    ]);
  });

  it('only moves the crowd when the waits grow', () => {
    expect(play('same')).toEqual({ seconds: 10, calls: 5500, turnedAway: 4500, unanswered: 0 });
    // 1, 2 and 4 seconds, and then 8 each time.
    expect(play('growing')).toEqual({ seconds: 63, calls: 5500, turnedAway: 4500, unanswered: 0 });
  });

  it('spreads the crowd with jitter', () => {
    const { seconds, turnedAway } = play('jitter');
    expect(seconds).toBeLessThan(5);
    expect(turnedAway).toBeLessThan(200);
  });

  it('answers everyone the first time when there’s room', () => {
    expect(play('same', 100, 100)).toEqual({
      seconds: 1,
      calls: 100,
      turnedAway: 0,
      unanswered: 0,
    });
  });

  it('stops waiting for the ones who never get through', () => {
    const { seconds, unanswered } = play('growing', 5000, 10);
    expect(seconds).toBe(longestSeconds);
    expect(unanswered).toBeGreaterThan(4000);
  });

  it('gives the same result every time', () => {
    expect(play('jitter')).toEqual(play('jitter'));
  });
});

describe('barsFor', () => {
  it('shows the busiest tick of each bar over a round number of seconds', () => {
    const { seconds, busiest } = barsFor(
      playWaits({ clients: 1000, answersPerTick: 100, wait: 'growing' }),
    );
    expect(seconds).toBe(longestSeconds);
    expect(busiest).toHaveLength(barCount);
    expect(busiest.map(callsIn).filter((calls) => calls > 0)).toEqual([
      1000, 900, 800, 700, 600, 500, 400, 300, 200, 100,
    ]);
  });

  it('starts at ten seconds for a short run', () => {
    expect(barsFor([{ answered: 1, turnedAway: 0 }]).seconds).toBe(10);
  });
});
