import type { PoolReport } from './connectionPool.ts';

/** What a connection is doing: a query, waiting for its request to finish a call, or nothing. */
export type Slot = 'querying' | 'held' | 'free';

/** One entry for each connection in the pool. The averages are rounded to whole connections. */
export function slotsFor(poolSize: number, { inUse, querying }: PoolReport): Slot[] {
  const taken = Math.min(poolSize, Math.round(inUse));
  const working = Math.min(taken, Math.round(querying));
  return Array.from({ length: poolSize }, (_, index) => {
    if (index < working) return 'querying';
    return index < taken ? 'held' : 'free';
  });
}
