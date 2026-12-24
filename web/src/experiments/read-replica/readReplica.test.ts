import { describe, expect, it } from 'vitest';
import { lagFor, pageTimes, people, readBack, type ReplicaSettings } from './readReplica.ts';

const play = (settings: Partial<ReplicaSettings>) =>
  readBack({ lag: 500, source: 'replica', primarySeconds: 2, ...settings });

describe('reading a change back', () => {
  it('has the average lag that was asked for, with a few far above it', () => {
    const lags = Array.from({ length: people }, (_, person) => lagFor(person, 500));
    expect(lags.reduce((sum, lag) => sum + lag, 0) / people).toBeCloseTo(500, -1);
    expect(Math.max(...lags)).toBeGreaterThan(3000);
  });

  it('misses the change on the first page more often than on later ones', () => {
    const { pages, confused, onPrimary } = play({});
    expect(pages.map(({ outOfDate }) => outOfDate)).toEqual([670, 135, 2, 0]);
    expect(confused).toBe(670);
    expect(onPrimary).toBe(0);
  });

  it('hardly shows with a short lag', () => {
    expect(play({ lag: 10 }).confused).toBe(0);
  });

  it('reads from the primary only as long as was asked for', () => {
    const { pages, onPrimary } = play({ source: 'primary-for-a-while' });
    expect(pages.map(({ fromPrimary }) => fromPrimary)).toEqual([people, people, 0, 0]);
    expect(onPrimary).toBe(0.5);
  });

  it('still misses changes when the lag outlasts that time', () => {
    expect(play({ source: 'primary-for-a-while', lag: 3000 }).confused).toBeGreaterThan(300);
    expect(play({ source: 'primary-for-a-while', lag: 3000, primarySeconds: 30 }).confused).toBe(0);
  });

  it('never misses one when it waits for the replica, which costs time', () => {
    const { confused, onPrimary, firstPageWait } = play({ source: 'wait' });
    expect([confused, onPrimary]).toEqual([0, 0]);
    // On average 500 ms · e^(-200/500).
    expect(firstPageWait).toBeCloseTo(335, -1);
  });

  it('leaves the replica unused when every read goes to the primary', () => {
    const { confused, onPrimary, pages } = play({ source: 'primary' });
    expect([confused, onPrimary]).toEqual([0, 1]);
    expect(pages).toHaveLength(pageTimes.length);
  });
});
