import type { Report } from './report.ts';

/** The simulation plays a design twice. The second rush is busier, and something breaks in it. */
export type Rush = 'first' | 'second';
/** What the player thinks will break first: the id of a weak spot, or nothing at all. */
export type Guess = string;
export const nothing: Guess = 'nothing';

/** What the list of runs shows. The rest of a report can be worked out again from the design. */
export type RunResult = Pick<Report, 'targets' | 'answeredWithin'>;

export interface Run<Design> {
  /** Counts from 1, and stays the same when older runs are dropped. */
  number: number;
  design: Design;
  rush: Rush;
  guess: Guess | null;
  result: RunResult;
}

export interface Session<Design, Estimate> {
  design: Design;
  /** Null until the player has worked out the load. */
  estimate: Estimate | null;
  guess: Guess | null;
  /** The newest run is last. */
  runs: readonly Run<Design>[];
  /** The number of the run to compare with. Null compares with the one before. */
  comparedWith: number | null;
}

export type SessionAction<Design, Estimate> =
  | { type: 'change'; change: Partial<Design> }
  | { type: 'estimate'; estimate: Estimate }
  | { type: 'guess'; guess: Guess }
  | { type: 'finish'; run: Omit<Run<Design>, 'number'> }
  | { type: 'compare'; with: number }
  | { type: 'start over'; design: Design };

export function newSession<Design>(firstDesign: Design): Session<Design, never> {
  return { design: firstDesign, estimate: null, guess: null, runs: [], comparedWith: null };
}

/** Enough to look back on, without a list that never ends. */
export const mostRuns = 20;

export function play<Design, Estimate>(
  session: Session<Design, Estimate>,
  action: SessionAction<Design, Estimate>,
): Session<Design, Estimate> {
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
      return newSession(action.design);
  }
}

/** Drops the oldest run, but keeps the first one that solved it. */
function withinLimit<Design>(runs: readonly Run<Design>[]): readonly Run<Design>[] {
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

/** Earlier runs of the same rush as the latest. Another rush is no comparison. */
export function comparableRuns<Design>({ runs }: Session<Design, unknown>): readonly Run<Design>[] {
  const latest = runs.at(-1);
  return runs.slice(0, -1).filter(({ rush }) => rush === latest?.rush);
}

/** The run shown beside the latest: the one the player picked, or else the one before. */
export function comparedRun<Design>(session: Session<Design, unknown>): Run<Design> | undefined {
  const candidates = comparableRuns(session);
  return candidates.find(({ number }) => number === session.comparedWith) ?? candidates.at(-1);
}

export function isSameDesign<Design extends object>(a: Design, b: Design): boolean {
  return (Object.keys(a) as (keyof Design)[]).every((key) => a[key] === b[key]);
}

/** The second rush comes once the design on screen has met every target in the first. */
export function nextRush<Design extends object>({ design, runs }: Session<Design, unknown>): Rush {
  const latest = runs.at(-1);
  if (!latest || !isSameDesign(design, latest.design)) return 'first';
  return latest.rush === 'first' && meetsTargets(latest) ? 'second' : 'first';
}
