export interface Attempt {
  /** Counts from 1, and stays the same when older attempts are dropped. */
  number: number;
  day: string;
  /** How many holds they got to. */
  holds: number;
  reachedTop: boolean;
}

/** What a climber has tried on one route. */
export interface AttemptLog {
  /** The newest attempt is last. */
  attempts: readonly Attempt[];
  /** The number of the attempt to compare with. Null compares with the one before. */
  comparedWith: number | null;
}

export type LogAction =
  { type: 'add'; attempt: Omit<Attempt, 'number'> } | { type: 'compare'; with: number };

export const newLog: AttemptLog = { attempts: [], comparedWith: null };

/** Enough to look back on, without a list that never ends. */
export const mostAttempts = 20;

export function update(log: AttemptLog, action: LogAction): AttemptLog {
  switch (action.type) {
    case 'add': {
      const attempt = { ...action.attempt, number: (log.attempts.at(-1)?.number ?? 0) + 1 };
      return { ...log, attempts: withinLimit([...log.attempts, attempt]) };
    }
    case 'compare':
      return { ...log, comparedWith: action.with };
  }
}

/** Drops the oldest attempt, but keeps the first one that reached the top. */
function withinLimit(attempts: readonly Attempt[]): readonly Attempt[] {
  if (attempts.length <= mostAttempts) return attempts;
  const firstToTop = attempts.find(({ reachedTop }) => reachedTop);
  const oldest = attempts.find((attempt) => attempt !== firstToTop);
  return attempts.filter((attempt) => attempt !== oldest);
}

export function isClimbed({ attempts }: AttemptLog): boolean {
  return attempts.some(({ reachedTop }) => reachedTop);
}

/** The attempt shown beside the latest: the one the climber picked, or else the one before. */
export function comparedAttempt({ attempts, comparedWith }: AttemptLog): Attempt | undefined {
  const earlier = attempts.slice(0, -1);
  return earlier.find(({ number }) => number === comparedWith) ?? earlier.at(-1);
}
