import { firstDesign, type Design } from './design.ts';
import type { Estimate } from './estimate.ts';
import type { EveningReport } from './report.ts';
import type { WeakSpotId } from './weakSpots.ts';

export type Night = 'opening' | 'second';
/** What the player thinks will break first. */
export type Guess = WeakSpotId | 'nothing';

/** What the list of runs shows. The rest of a report can be worked out again from the design. */
export type RunResult = Pick<EveningReport, 'targets' | 'answeredWithin'>;

export interface Run {
  /** Counts from 1, and stays the same when older runs are dropped. */
  number: number;
  design: Design;
  night: Night;
  guess: Guess | null;
  result: RunResult;
}

export interface Session {
  design: Design;
  /** Null until the player has worked out the load. */
  estimate: Estimate | null;
  guess: Guess | null;
  /** The newest run is last. */
  runs: readonly Run[];
  /** The number of the run to compare with. Null compares with the one before. */
  comparedWith: number | null;
}

export type SessionAction =
  | { type: 'change'; change: Partial<Design> }
  | { type: 'estimate'; estimate: Estimate }
  | { type: 'guess'; guess: Guess }
  | { type: 'finish'; run: Omit<Run, 'number'> }
  | { type: 'compare'; with: number }
  | { type: 'start over' };

export const newSession: Session = {
  design: firstDesign,
  estimate: null,
  guess: null,
  runs: [],
  comparedWith: null,
};

/** Enough to look back on, without a list that never ends. */
export const mostRuns = 20;

export function play(session: Session, action: SessionAction): Session {
  switch (action.type) {
    case 'change':
      return { ...session, design: { ...session.design, ...action.change } };
    case 'estimate':
      return { ...session, estimate: action.estimate };
    case 'guess':
      return { ...session, guess: action.guess };
    case 'finish': {
      const run = { ...action.run, number: (session.runs.at(-1)?.number ?? 0) + 1 };
      return { ...session, guess: null, runs: withinLimit([...session.runs, run]) };
    }
    case 'compare':
      return { ...session, comparedWith: action.with };
    case 'start over':
      return newSession;
  }
}

/** Drops the oldest run, but keeps the first one that solved it. */
function withinLimit(runs: readonly Run[]): readonly Run[] {
  if (runs.length <= mostRuns) return runs;
  const solving = runs.find(hasSolved);
  const oldest = runs.find((run) => run !== solving);
  return runs.filter((run) => run !== oldest);
}

export function meetsTargets({ result }: Run): boolean {
  return result.targets.every(({ isMet }) => isMet);
}

function hasSolved(run: Run): boolean {
  return run.night === 'second' && meetsTargets(run);
}

export function isSolved({ runs }: Session): boolean {
  return runs.some(hasSolved);
}

/** Earlier runs on the same night as the latest. Another night is no comparison. */
export function comparableRuns({ runs }: Session): readonly Run[] {
  const latest = runs.at(-1);
  return runs.slice(0, -1).filter(({ night }) => night === latest?.night);
}

/** The run shown beside the latest: the one the player picked, or else the one before. */
export function comparedRun(session: Session): Run | undefined {
  const candidates = comparableRuns(session);
  return candidates.find(({ number }) => number === session.comparedWith) ?? candidates.at(-1);
}

export function isSameDesign(a: Design, b: Design): boolean {
  return (Object.keys(a) as (keyof Design)[]).every((key) => a[key] === b[key]);
}

/** The second night comes once the design on screen has met every target on the first. */
export function nextNight({ design, runs }: Session): Night {
  const latest = runs.at(-1);
  if (!latest || !isSameDesign(design, latest.design)) return 'opening';
  return latest.night === 'opening' && meetsTargets(latest) ? 'second' : 'opening';
}
