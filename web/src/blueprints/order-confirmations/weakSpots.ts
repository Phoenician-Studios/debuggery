import type { TargetResult, WeakSpot } from '../lab/report.ts';
import type { EventKind } from './log.ts';
import type { Outcome, Sample } from './simulate.ts';
import { confirmedWithinSeconds, type TargetId } from './targets.ts';

/** The parts of a design that can let the afternoon down. Also what the player can guess. */
export const weakSpotIds = [
  'mail provider',
  'stock',
  'handover',
  'workers',
  'dropped jobs',
  'repeats',
  'broken job',
] as const;
export type WeakSpotId = (typeof weakSpotIds)[number];
type AfternoonWeakSpot = WeakSpot & { id: WeakSpotId };

/** When this share of the jobs fails, it's the failing ones that keep the workers busy. */
const mostlyFailing = 0.5;

/** What broke, earliest first. Empty when the design met every target it can miss by breaking. */
export function findWeakSpots(
  outcome: Outcome,
  targets: readonly TargetResult[],
): AfternoonWeakSpot[] {
  const isMissed = (id: TargetId) => targets.some((target) => target.id === id && !target.isMet);
  const first = (kind: EventKind) => outcome.log.firstOf(kind);
  const spots = new Map<WeakSpotId, number>();
  const add = (id: WeakSpotId, at: number | undefined) => {
    if (at !== undefined) spots.set(id, Math.min(at, spots.get(id) ?? Infinity));
  };

  if (isMissed('stock')) add('stock', first('oversold'));
  if (isMissed('checkout')) {
    // One slow checkout means nothing. This is where slowness set in.
    const sample = outcome.samples.find((one) => one.poorRequests > one.requests * 0.05);
    add(first('job not sent') === undefined ? 'mail provider' : 'handover', sample?.at);
  }
  if (isMissed('no-extras')) {
    add('handover', first('email without order'));
    add('repeats', first('email sent again'));
  }
  const goesRound = outcome.lost.some(({ isBroken, pending }) => isBroken && pending > 0);
  const stuckAt = goesRound ? outcome.samples.find(isStuck)?.at : undefined;
  if (isMissed('none-lost')) {
    add('dropped jobs', first('job dropped') ?? first('job lost in crash'));
    add('dropped jobs', first('email given up'));
    add('broken job', stuckAt);
    const usesQueue = outcome.orders.some(({ isHandedOver }) => isHandedOver);
    if (usesQueue && outcome.lost.some(({ isHandedOver }) => !isHandedOver)) {
      add('handover', first('job not sent'));
    }
  }
  if (isMissed('confirmation')) {
    const late = outcome.samples.find(({ oldestJob }) => oldestJob > confirmedWithinSeconds);
    if (stuckAt === undefined) add('workers', late?.at);
    else add('broken job', stuckAt);
  }
  return [...spots].map(([id, at]) => ({ id, at })).sort((a, b) => a.at - b.at);
}

const isStuck = ({ jobsFailed, jobsStarted }: Sample) =>
  jobsStarted > 0 && jobsFailed > jobsStarted * mostlyFailing;
