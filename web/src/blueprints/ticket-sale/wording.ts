import { count, percent } from '../lab/format.ts';
import type { NumberWording, PromiseWording, WeakSpotWording } from '../lab/lab.ts';
import { databaseQueries, type Design } from './design.ts';
import type { OwnCrowd } from './ownCrowd.ts';
import {
  budget,
  mostPoorRequests,
  seatsToSell,
  sellWithinMinutes,
  type NumberId,
  type PromiseId,
} from './targets.ts';
import { timings } from './timings.ts';
import type { WeakSpotId } from './weakSpots.ts';

/** The targets about what must never happen. */
export const promises: readonly (PromiseWording & { id: PromiseId })[] = [
  {
    id: 'one-ticket-per-seat',
    goal: 'No seat is sold twice',
    actual: (seats) => (seats === 1 ? '1 seat sold twice' : `${count(seats)} seats sold twice`),
  },
  {
    id: 'keeps-paid-seats',
    goal: 'Nobody pays for a seat they’ve lost',
    actual: (people) =>
      people === 1
        ? '1 person paid for a lost seat'
        : `${count(people)} people paid for a lost seat`,
  },
];

/** The targets with a number to reach, or to stay under. */
export const numbers: readonly (NumberWording & { id: NumberId })[] = [
  {
    id: 'sells',
    name: `Seats sold in ${sellWithinMinutes} minutes`,
    goal: `Target: ${count(seatsToSell)} or more`,
    actual: count,
    short: (seats) => `${count(seats)} sold`,
  },
  {
    id: 'answers',
    name: `Requests failed or over ${timings.quickAnswer} s`,
    goal: `Target: ${percent(mostPoorRequests)} or less`,
    actual: percent,
    short: (share) => `${percent(share)} slow or failed`,
  },
  {
    id: 'budget',
    name: 'Cost of the evening',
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
      'More requests came in than the servers could work on. When people gave up on a slow one, the servers didn’t know, and did the work anyway.',
    lesson: { id: 'system-load-balancing', name: 'load balancing' },
  },
  {
    id: 'database',
    name: 'The database',
    term: 'a bottleneck',
    finding:
      'The database had more to do than time to do it. Every server place waiting for it was a place nobody else could use, so the servers filled up too.',
    lesson: { id: 'system-caching', name: 'caching' },
  },
  {
    id: 'old map',
    name: 'An old seat map',
    term: 'a stale cache',
    finding:
      'Many people picked a seat that was gone already when they were sent the map. Each of them had to look again and pick again, which is two more requests for the servers.',
    lesson: { id: 'system-caching', name: 'caching' },
  },
  {
    id: 'claims',
    name: 'Two people get one seat',
    term: 'a double booking',
    finding:
      'One seat has two tickets. Follow the two customers who bought it, and compare when each of them got the seat and paid.',
    lesson: { id: 'db-lost-updates', name: 'lost updates' },
  },
  {
    id: 'claim line',
    name: 'The line to claim a seat',
    term: 'lock contention',
    finding:
      'Claims went one at a time, for the whole hall. The line for the lock grew faster than it moved, and every request in it kept a server busy.',
    lesson: { id: 'math-queues', name: 'queueing theory' },
  },
  {
    id: 'hold time',
    name: 'How long seats are kept',
    finding:
      'Look at who holds the seats in the database, and since when. Then follow someone who never paid, or who paid too late. The limit on how long a hold lasts is called its timeout.',
    lesson: { id: 'system-estimating', name: 'estimating' },
  },
  {
    id: 'waiting room',
    name: 'The waiting room is too slow',
    finding:
      'A waiting room is a kind of admission control, and this one let in too few. Seats were free while buyers were still outside.',
    lesson: { id: 'system-rate-limits', name: 'rate limits' },
  },
];

export const claimWording: Record<Design['claim'], string> = {
  'check-then-save': 'Read the seat, then save it',
  'save-if-free': 'Save it on condition that it’s free',
  'one-at-a-time': 'Lock the hall while one person claims',
};

/** The six decisions in one line, for telling runs apart. */
export function designWording(design: Design): string {
  const { servers, database, mapAgeSeconds, claim, holdMinutes, letInPerMinute } = design;
  return [
    servers === 1 ? '1 server' : `${servers} servers`,
    `${databaseQueries[database]} queries at a time`,
    mapAgeSeconds === 0 ? 'map always read' : `map up to ${mapAgeSeconds} s old`,
    claimWording[claim].charAt(0).toLowerCase() + claimWording[claim].slice(1),
    holdMinutes === null ? 'seats kept until paid for' : `seats kept ${holdMinutes} min`,
    letInPerMinute === null ? 'no waiting room' : `${count(letInPerMinute)} let in a minute`,
  ].join(' · ');
}

/** The crowd's settings in one line, for telling runs apart. */
export function crowdWording({ people, halfWithinSeconds, serverStopsAtMinute }: OwnCrowd): string {
  return [
    `${count(people)} people`,
    `half within ${count(halfWithinSeconds)} s`,
    serverStopsAtMinute === null
      ? 'no server stops'
      : `a server stops after ${serverStopsAtMinute} min`,
  ].join(' · ');
}
