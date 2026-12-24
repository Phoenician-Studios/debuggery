import { mainCause } from '../lab/mainCause.ts';
import type { TargetResult, WeakSpot } from '../lab/report.ts';
import { seatCount } from './evening.ts';
import type { Outcome, Sample } from './simulate.ts';
import { seatsSoldTwice, sellWithinMinutes, type TargetId } from './targets.ts';

/** The parts of a design that can let the evening down. Also what the player can guess. */
export const weakSpotIds = [
  'servers',
  'database',
  'old map',
  'claims',
  'claim line',
  'hold time',
  'waiting room',
] as const;
export type WeakSpotId = (typeof weakSpotIds)[number];
type EveningWeakSpot = WeakSpot & { id: WeakSpotId };

/** A few seats are always free for a moment, between one customer and the next. */
const seatsBetweenCustomers = 20;
/** A place that's busy this much of the time has a line that only grows. */
const swamped = 0.95;
/** Some seats always go while the map is on its way. Above this share, the map is to blame. */
const manyOldMaps = 0.4;

/** What broke, earliest first. Empty when the design met every target it can miss by breaking. */
export function findWeakSpots(
  outcome: Outcome,
  targets: readonly TargetResult[],
): EveningWeakSpot[] {
  const isMissed = (id: TargetId) => targets.some((target) => target.id === id && !target.isMet);
  const spots: EveningWeakSpot[] = [];
  if (isMissed('one-ticket-per-seat')) spots.push({ id: 'claims', at: firstSecondTicket(outcome) });
  if (isMissed('keeps-paid-seats')) {
    const lost = outcome.log.find(({ kind }) => kind === 'paid for a lost seat');
    spots.push({ id: 'hold time', at: lost?.at ?? 0 });
  }
  if (isMissed('answers')) {
    const cause = mainCause(outcome.samples, bottleneck);
    if (cause) spots.push(cause);
    if (cause?.id === 'servers' && isMapTooOld(outcome))
      spots.push({ id: 'old map', at: cause.at });
  }
  if (isMissed('sells') && !isMissed('answers')) {
    const deadline = sellWithinMinutes * 60;
    spots.push({ id: isDoorTooSlow(outcome) ? 'waiting room' : 'hold time', at: deadline });
  }
  return spots.sort((a, b) => a.at - b.at);
}

/** Most people who missed out on a seat were sent a map that still showed it, though it was gone. */
function isMapTooOld({ log }: Outcome): boolean {
  const refused = log.filter(({ kind }) => kind === 'seat was taken');
  return refused.filter(({ wasGone }) => wasGone).length > refused.length * manyOldMaps;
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
