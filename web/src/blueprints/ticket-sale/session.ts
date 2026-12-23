import { firstDesign, type Design } from './design.ts';
import type { EveningReport } from './report.ts';
import type { WeakSpotId } from './weakSpots.ts';

export type Night = 'opening' | 'second';
/** What the player thinks will break first. */
export type Guess = WeakSpotId | 'nothing';

export interface Run {
  design: Design;
  night: Night;
  guess: Guess | null;
  report: EveningReport;
}

export interface Session {
  design: Design;
  guess: Guess | null;
  /** The newest run is last. */
  runs: readonly Run[];
}

export type SessionAction =
  | { type: 'change'; change: Partial<Design> }
  | { type: 'guess'; guess: Guess }
  | { type: 'finish'; run: Run };

export const newSession: Session = { design: firstDesign, guess: null, runs: [] };

export function play(session: Session, action: SessionAction): Session {
  switch (action.type) {
    case 'change':
      return { ...session, design: { ...session.design, ...action.change } };
    case 'guess':
      return { ...session, guess: action.guess };
    case 'finish':
      return { ...session, guess: null, runs: [...session.runs, action.run] };
  }
}

export function meetsTargets({ report }: Run): boolean {
  return report.targets.every(({ isMet }) => isMet);
}

/** The run before this one on the same night. Another night is no comparison. */
export function previousRun({ runs }: Session): Run | undefined {
  const latest = runs.at(-1);
  return runs.slice(0, -1).findLast(({ night }) => night === latest?.night);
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

export function isSolved({ runs }: Session): boolean {
  return runs.some((run) => run.night === 'second' && meetsTargets(run));
}
