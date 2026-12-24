import { describe, expect, it } from 'vitest';
import { connectionsNeeded, playPool, type PoolSettings } from './connectionPool.ts';
import { slotsFor } from './slots.ts';

const slowCallInside: PoolSettings = { requestsPerSecond: 20, poolSize: 10, callsInside: true };

describe('playPool', () => {
  it('fails most requests when each one holds its connection during a slow call', () => {
    const report = playPool(slowCallInside);
    expect(report.requests).toBe(1200);
    expect(report.failed).toBeGreaterThan(800);
    expect(report.inUse).toBe(10);
    expect(report.querying).toBeLessThan(1);
    // 20 a second, for the 3 seconds that each one waits.
    expect(report.waiting).toBeCloseTo(60);
  });

  it('needs exactly as many connections as Little’s law says', () => {
    expect(connectionsNeeded(slowCallInside)).toBeCloseTo(41);
    expect(playPool({ ...slowCallInside, poolSize: 41 }).failed).toBe(0);
    expect(playPool({ ...slowCallInside, poolSize: 40 }).waiting).toBeGreaterThan(0);
  });

  it('gets by with one connection when the call comes first', () => {
    const report = playPool({ requestsPerSecond: 19, poolSize: 1, callsInside: false });
    expect(report.failed).toBe(0);
    expect(report.inUse).toBeCloseTo(0.95, 1);
  });

  it('counts the failures of the last requests, whose call comes first', () => {
    const report = playPool({ requestsPerSecond: 200, poolSize: 1, callsInside: false });
    // The connection serves 20 a second, from the first call's end until the last request gives up.
    expect(report.requests - report.failed).toBe(20 * 63);
  });

  it('can’t be saved by the largest pool once enough requests come', () => {
    const busy = { requestsPerSecond: 60, poolSize: 100 };
    expect(playPool({ ...busy, callsInside: true }).failed).toBeGreaterThan(0);
    expect(playPool({ ...busy, callsInside: false }).failed).toBe(0);
  });
});

describe('slotsFor', () => {
  const report = { requests: 0, failed: 0, waiting: 0 };

  it('gives each connection one state', () => {
    expect(slotsFor(4, { ...report, inUse: 2.9, querying: 1.2 })).toEqual([
      'querying',
      'held',
      'held',
      'free',
    ]);
  });

  it('never shows more than the pool has', () => {
    expect(slotsFor(1, { ...report, inUse: 1.6, querying: 1.6 })).toEqual(['querying']);
  });
});
