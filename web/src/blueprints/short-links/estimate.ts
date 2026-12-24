import { possibleCodes, shareTaken, codesInUse } from './codes.ts';
import { firstDesign } from './design.ts';
import type { Sample } from './simulate.ts';
import { databaseQueries, timings } from './timings.ts';

/** What the player worked out before running anything. */
export interface Estimate {
  /** A second. */
  clicks: number;
  /** Links the database can read in a second. */
  reads: number;
  /** Of 100 codes picked at random, how many belong to a link already. */
  taken: number;
}

const clicksADay = 35_000_000;
const newLinksADay = 216_000;
const busyHours = 12;
const busySeconds = busyHours * 3600;

/** The same sums the page shows. */
export const sums = {
  clicksADay,
  newLinksADay,
  busyHours,
  busySeconds,
  clicks: Math.round(clicksADay / busySeconds),
  newLinks: Math.round(newLinksADay / busySeconds),
  reads: Math.round(databaseQueries / timings.readLink),
  codesInUse,
  possibleCodes: possibleCodes(firstDesign.codeLength),
  taken: Math.round(shareTaken(firstDesign.codeLength) * 100),
};

/** The clicks out of 100 that can't go to the database, because it has no time for them. */
export const shareForCache = Math.round((1 - sums.reads / sums.clicks) * 100);

export interface MeasuredLoad {
  /** The most clicks and other requests in a second. */
  requests: number;
  /** The most links the database was asked for in a second. */
  reads: number;
  /** The part of all the links needed that came from the cache. */
  fromCache: number;
}

/** What one morning shows for the same numbers. */
export function measureLoad(samples: readonly Sample[]): MeasuredLoad {
  let [before, requests, reads, lookups, fromCache] = [0, 0, 0, 0, 0];
  for (const sample of samples) {
    const seconds = sample.at - before;
    before = sample.at;
    requests = Math.max(requests, sample.requests / seconds);
    reads = Math.max(reads, sample.databaseReads / seconds);
    lookups += sample.lookups;
    fromCache += sample.lookupsFromCache;
  }
  return { requests, reads, fromCache: lookups === 0 ? 0 : fromCache / lookups };
}

/** Why the morning's numbers aren't the sum's, in a sentence each. */
export function whyTheyDiffer({ requests, reads, fromCache }: MeasuredLoad): string[] {
  const percent = Math.round(fromCache * 100);
  return [
    ...(requests > sums.clicks * 1.3
      ? [
          'Clicks came in faster than on an average day. People who give up click again, and the big show brings more clicks.',
        ]
      : []),
    reads > sums.reads * 0.9
      ? 'The database was asked for as much as it can read, or more, so requests had to wait.'
      : `The cache answered ${percent} of 100 clicks, so the database had time left.`,
  ];
}
