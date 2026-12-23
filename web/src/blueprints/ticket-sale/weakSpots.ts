import { seatCount } from './evening.ts';
import type { Outcome, Sample } from './simulate.ts';
import { seatsSoldTwice, sellWithinMinutes, type TargetId, type TargetResult } from './targets.ts';

/** The parts of a design that can let the evening down. Also what the player can guess. */
export const weakSpotIds = [
  'servers',
  'database',
  'claims',
  'claim line',
  'hold time',
  'waiting room',
] as const;
export type WeakSpotId = (typeof weakSpotIds)[number];

export interface WeakSpot {
  id: WeakSpotId;
  /** When it first showed, in seconds after the doors open. */
  at: number;
}

/** A few seats are always free for a moment, between one customer and the next. */
const seatsBetweenCustomers = 20;
/** A place that's busy this much of the time has a line that only grows. */
const swamped = 0.95;

/** What broke, earliest first. Empty when the design met every target it can miss by breaking. */
export function findWeakSpots(outcome: Outcome, targets: readonly TargetResult[]): WeakSpot[] {
  const isMissed = (id: TargetId) => targets.some((target) => target.id === id && !target.isMet);
  const spots: WeakSpot[] = [];
  if (isMissed('one-ticket-per-seat')) spots.push({ id: 'claims', at: firstSecondTicket(outcome) });
  if (isMissed('keeps-paid-seats')) {
    const lost = outcome.log.find(({ kind }) => kind === 'paid for a lost seat');
    spots.push({ id: 'hold time', at: lost?.at ?? 0 });
  }
  if (isMissed('answers')) {
    // One slow answer means nothing. This is where slowness set in.
    const sample = outcome.samples.find((one) => one.poorRequests > one.requests * 0.05);
    if (sample) spots.push({ id: bottleneck(sample), at: sample.at });
  }
  if (isMissed('sells') && !isMissed('answers')) {
    const deadline = sellWithinMinutes * 60;
    spots.push({ id: isDoorTooSlow(outcome) ? 'waiting room' : 'hold time', at: deadline });
  }
  return spots.sort((a, b) => a.at - b.at);
}

/** Halfway to the deadline, seats are still free and people are still outside. */
function isDoorTooSlow({ samples }: Outcome): boolean {
  const halfway = samples.find(({ at }) => at >= (sellWithinMinutes * 60) / 2);
  if (!halfway) return false;
  const free = seatCount - halfway.seatsSold - halfway.seatsHeld;
  return halfway.inWaitingRoom > 0 && free > seatsBetweenCustomers;
}

/** What the slow requests were waiting for. A server that waits for the database is busy too. */
function bottleneck({ waitingToClaim, databaseBusy }: Sample): WeakSpotId {
  if (waitingToClaim > 0) return 'claim line';
  return databaseBusy > swamped ? 'database' : 'servers';
}

function firstSecondTicket(outcome: Outcome): number {
  const times = seatsSoldTwice(outcome).map(
    (seat) => outcome.seats.ticketsFor(seat)[1]?.soldAt ?? Infinity,
  );
  return Math.min(...times);
}
