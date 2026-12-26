import { count, percent } from '../lab/format.ts';
import type { NumberWording, PromiseWording, WeakSpotWording } from '../lab/lab.ts';
import { strangersGuesses } from './codes.ts';
import type { Design } from './design.ts';
import {
  budget,
  longestCode,
  mostGuessesThatOpen,
  mostPoorRequests,
  takenDownWithinSeconds,
  type NumberId,
  type PromiseId,
} from './targets.ts';
import { timings } from './timings.ts';
import type { WeakSpotId } from './weakSpots.ts';

/** The targets about what must never happen. */
export const promises: readonly (PromiseWording & { id: PromiseId })[] = [
  {
    id: 'keeps-links',
    goal: 'Every new link is saved, and none replaces another',
    actual: (links) => (links === 1 ? '1 link lost' : `${count(links)} links lost`),
  },
  {
    id: 'hard-to-guess',
    goal: `Trying ${count(strangersGuesses)} codes opens ${mostGuessesThatOpen} links or fewer`,
    actual: (links) => (links === 1 ? '1 link opened' : `${count(links)} links opened`),
  },
  {
    id: 'takes-down',
    goal: `A link that’s taken down stops working within ${takenDownWithinSeconds / 60} minutes`,
    actual: (seconds) => `The slowest took ${count(seconds)} seconds`,
  },
];

/** The targets with a number to reach, or to stay under. */
export const numbers: readonly (NumberWording & { id: NumberId })[] = [
  {
    id: 'answers',
    name: `Requests failed or over ${timings.quickAnswer} s`,
    goal: `Target: ${percent(mostPoorRequests)} or less`,
    actual: percent,
    short: (share) => `${percent(share)} slow or failed`,
  },
  {
    id: 'code-length',
    name: 'Characters in a code',
    goal: `Target: ${longestCode} or fewer`,
    actual: count,
    short: (characters) => `codes of ${characters}`,
  },
  {
    id: 'budget',
    name: 'Cost of the morning',
    goal: `Target: $${budget} or less`,
    actual: (dollars) => `$${count(dollars)}`,
    short: (dollars) => `$${count(dollars)}`,
  },
];

export const weakSpots: readonly (WeakSpotWording & { id: WeakSpotId })[] = [
  {
    id: 'servers',
    name: 'The servers',
    term: 'saturation',
    finding:
      'More requests came in than the servers could work on. People gave up and clicked again, which made the line longer. Once it’s full, the servers turn requests away, and new links with them.',
    lesson: { id: 'system-load-balancing', name: 'load balancing' },
  },
  {
    id: 'database',
    name: 'The database',
    term: 'a bottleneck',
    finding:
      'More links had to be read than the database can read. Each request waiting for it kept a place on a server, so the servers filled up and turned others away.',
    lesson: { id: 'system-caching', name: 'caching' },
  },
  {
    id: 'one link',
    name: 'One popular link',
    term: 'a cache stampede',
    finding:
      'The database read the same link many times at once, and everything else had to wait behind those reads. Compare clicks and reads in the table of busiest links.',
    lesson: { id: 'system-caching', name: 'caching' },
  },
  {
    id: 'codes',
    name: 'Two links get one code',
    term: 'a collision',
    finding:
      'New links got codes that already belonged to someone. The logs show what the servers did about it.',
    lesson: { id: 'math-collisions', name: 'collisions' },
  },
  {
    id: 'guessing',
    name: 'Codes are easy to guess',
    term: 'an enumeration attack',
    finding: `Someone tried ${count(strangersGuesses)} codes and opened links that nobody had given them.`,
    lesson: { id: 'math-counting', name: 'combinatorics' },
  },
  {
    id: 'old copies',
    name: 'Links that were taken down',
    term: 'a stale cache',
    finding:
      'A link was reported as a scam and taken down, and people were still sent there minutes later. Compare the two times in the table of links that were taken down.',
    lesson: { id: 'system-caching', name: 'caching' },
  },
];

export const codeWording: Record<Design['codes'], string> = {
  'save-anyway': 'Pick one at random and save it',
  'save-if-free': 'Pick one at random, save it on condition that it’s free, or pick again',
  'count-up': 'Take the next one in order',
};

export const missWording: Record<Design['onMiss'], string> = {
  'everyone-asks': 'Every request asks the database',
  'one-asks': 'The first one asks, and the rest wait for its result',
};

const shortCodes: Record<Design['codes'], string> = {
  'save-anyway': 'random codes, saved without a check',
  'save-if-free': 'random codes, saved if free',
  'count-up': 'codes in order',
};

/** The six decisions in one line, for telling runs apart. */
export function designWording(design: Design): string {
  const { servers, cachedLinks, keepSeconds, onMiss, codeLength, codes } = design;
  return [
    servers === 1 ? '1 server' : `${servers} servers`,
    cachedLinks === 0 ? 'no cache' : `${count(cachedLinks)} links in the cache`,
    `kept ${count(keepSeconds)} s`,
    onMiss === 'one-asks' ? 'one request asks' : 'every request asks',
    `${codeLength} characters`,
    shortCodes[codes],
  ].join(' · ');
}
