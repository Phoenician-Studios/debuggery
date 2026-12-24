import type { TargetResult, WeakSpot } from '../lab/report.ts';
import type { EventKind } from './log.ts';
import type { Outcome, Sample } from './simulate.ts';
import { takenDownWithinSeconds, type TargetId } from './targets.ts';

/** The parts of a design that can let the morning down. Also what the player can guess. */
export const weakSpotIds = [
  'servers',
  'database',
  'one link',
  'codes',
  'guessing',
  'old copies',
] as const;
export type WeakSpotId = (typeof weakSpotIds)[number];
type MorningWeakSpot = WeakSpot & { id: WeakSpotId };

/** A place that's busy this much of the time has a line that only grows. */
const swamped = 0.9;
/** Reading a link twice at once happens. This share of the reads means it's what fills the line. */
const manyRepeats = 0.1;

/** What broke, earliest first. Empty when the design met every target it can miss by breaking. */
export function findWeakSpots(
  outcome: Outcome,
  targets: readonly TargetResult[],
): MorningWeakSpot[] {
  const isMissed = (id: TargetId) => targets.some((target) => target.id === id && !target.isMet);
  const spots: MorningWeakSpot[] = [];
  // Links that the servers turned away are lost too, but that isn't about their codes.
  const codeLostAt = firstTime(outcome, 'link replaced') ?? firstTime(outcome, 'link not saved');
  if (codeLostAt !== undefined) spots.push({ id: 'codes', at: codeLostAt });
  if (isMissed('hard-to-guess')) {
    spots.push({ id: 'guessing', at: firstTime(outcome, 'codes guessed') ?? 0 });
  }
  if (isMissed('takes-down')) {
    const late = outcome.takenDown.find(
      ({ at, lastSentAt }) => lastSentAt !== null && lastSentAt - at > takenDownWithinSeconds,
    );
    spots.push({ id: 'old copies', at: (late?.at ?? 0) + takenDownWithinSeconds });
  }
  if (isMissed('answers')) {
    // One slow answer means nothing. This is where slowness set in.
    const sample = outcome.samples.find((one) => one.poorRequests > one.requests * 0.05);
    if (sample) spots.push({ id: bottleneck(sample), at: sample.at });
  }
  return spots.sort((a, b) => a.at - b.at);
}

/** What the slow requests were waiting for. A server that waits for the database is busy too. */
function bottleneck({ databaseBusy, databaseReads, repeatedReads }: Sample): WeakSpotId {
  if (repeatedReads > databaseReads * manyRepeats) return 'one link';
  return databaseBusy > swamped ? 'database' : 'servers';
}

function firstTime({ log }: Outcome, kind: EventKind): number | undefined {
  return log.lines.find((line) => line.kind === kind)?.at;
}
