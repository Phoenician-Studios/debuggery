import type { Report } from './report.ts';

/**
 * The simulation plays a design twice. The second rush is busier, and something breaks in it.
 * Some labs also let the player make up a crowd. Those runs never count.
 */
export type Rush<Crowd extends object = object> = 'first' | 'second' | { ownCrowd: Crowd };
/** What the player thinks will break first: the id of a weak spot, or nothing at all. */
export type Guess = string;
export const nothing: Guess = 'nothing';

/** What the list of runs shows. The rest of a report can be worked out again from the design. */
export type RunResult = Pick<Report, 'targets' | 'answeredWithin'>;

export interface Run<Design, Crowd extends object = object> {
  /** Counts from 1, and stays the same when older runs are dropped. */
  number: number;
  design: Design;
  rush: Rush<Crowd>;
  guess: Guess | null;
  result: RunResult;
}

export interface Session<Design, Estimate, Crowd extends object = object> {
  design: Design;
  /** The player's own crowd, for the next run. Null plays the set rushes. */
  ownCrowd: Crowd | null;
  /** Null until the player has worked out the load. */
  estimate: Estimate | null;
  guess: Guess | null;
  /** The newest run is last. */
  runs: readonly Run<Design, Crowd>[];
  /** The number of the run to compare with. Null compares with the one before. */
  comparedWith: number | null;
}

export type SessionAction<Design, Estimate, Crowd extends object = object> =
  | { type: 'change'; change: Partial<Design> }
  | { type: 'choose crowd'; ownCrowd: Crowd | null }
  | { type: 'estimate'; estimate: Estimate }
  | { type: 'guess'; guess: Guess }
  | { type: 'finish'; run: Omit<Run<Design, Crowd>, 'number'> }
  | { type: 'compare'; with: number }
  | { type: 'start over'; design: Design };

export function newSession<Design>(firstDesign: Design): Session<Design, never, never> {
  return {
    design: firstDesign,
    ownCrowd: null,
    estimate: null,
    guess: null,
    runs: [],
    comparedWith: null,
  };
}

/** Enough to look back on, without a list that never ends. */
export const mostRuns = 20;

export function play<Design, Estimate, Crowd extends object>(
  session: Session<Design, Estimate, Crowd>,
  action: SessionAction<Design, Estimate, Crowd>,
): Session<Design, Estimate, Crowd> {
  switch (action.type) {
    case 'change':
      return { ...session, design: { ...session.design, ...action.change } };
    case 'choose crowd':
      return { ...session, ownCrowd: action.ownCrowd };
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
      return newSession(action.design);
  }
}

/** Drops the oldest run, but keeps the first one that solved it. */
function withinLimit<Design, Crowd extends object>(
  runs: readonly Run<Design, Crowd>[],
): readonly Run<Design, Crowd>[] {
  if (runs.length <= mostRuns) return runs;
  const solving = runs.find(hasSolved);
  const oldest = runs.find((run) => run !== solving);
  return runs.filter((run) => run !== oldest);
}

export function meetsTargets({ result }: Run<unknown>): boolean {
  return result.targets.every(({ isMet }) => isMet);
}

function hasSolved(run: Run<unknown>): boolean {
  return run.rush === 'second' && meetsTargets(run);
}

export function isSolved({ runs }: Session<unknown, unknown>): boolean {
  return runs.some(hasSolved);
}

/** Whether the same people come at the same moments. Two crowds of the player's own can differ. */
function isSameRush(a: Rush, b: Rush): boolean {
  if (typeof a === 'string' || typeof b === 'string') return a === b;
  return isSameDesign(a.ownCrowd, b.ownCrowd);
}

/** Earlier runs of the same rush as the latest. Another rush is no comparison. */
export function comparableRuns<Design>({ runs }: Session<Design, unknown>): readonly Run<Design>[] {
  const latest = runs.at(-1);
  return runs
    .slice(0, -1)
    .filter(({ rush }) => latest !== undefined && isSameRush(rush, latest.rush));
}

/** The run shown beside the latest: the one the player picked, or else the one before. */
export function comparedRun<Design>(session: Session<Design, unknown>): Run<Design> | undefined {
  const candidates = comparableRuns(session);
  return candidates.find(({ number }) => number === session.comparedWith) ?? candidates.at(-1);
}

export function isSameDesign<Design extends object>(a: Design, b: Design): boolean {
  return (Object.keys(a) as (keyof Design)[]).every((key) => a[key] === b[key]);
}

/** The crowd the player made up last, to go on from when they want one again. */
export function lastOwnCrowd<Crowd extends object>({
  runs,
}: Session<unknown, unknown, Crowd>): Crowd | undefined {
  const rush = runs.findLast((run) => typeof run.rush === 'object')?.rush;
  return typeof rush === 'object' ? rush.ownCrowd : undefined;
}

/**
 * The second rush comes once the design on screen has met every target in the first. Runs with the
 * player's own crowd in between change nothing about that.
 */
export function nextRush<Design extends object, Crowd extends object>({
  design,
  ownCrowd,
  runs,
}: Session<Design, unknown, Crowd>): Rush<Crowd> {
  if (ownCrowd !== null) return { ownCrowd };
  const latest = runs.findLast(({ rush }) => typeof rush === 'string');
  if (!latest || !isSameDesign(design, latest.design)) return 'first';
  return latest.rush === 'first' && meetsTargets(latest) ? 'second' : 'first';
}
