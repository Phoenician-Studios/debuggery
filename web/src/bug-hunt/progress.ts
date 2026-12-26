export const bestScoresKey = 'debuggery.bug-hunt.best-scores';

/** The part of the browser's Storage API this needs, so tests can pass a plain object. */
export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

/** A store that can also say what it holds and let go of it, which a reset needs. */
export interface ClearableStore extends KeyValueStore {
  keys: () => string[];
  removeItem: (key: string) => void;
}

/** A star lit in practice. A round played for a score always earns more, so this never beats one. */
export const practicedScore = 0;

/** Best score per Level or incident id. */
export type BestScores = Readonly<Record<string, number>>;

/**
 * The browser's localStorage, or a throwaway in-memory store when the browser blocks it.
 * Some privacy settings make merely reading window.localStorage throw a SecurityError.
 */
export function browserStore(): ClearableStore {
  try {
    return keepingFailedWrites(window.localStorage);
  } catch {
    return inMemoryStore();
  }
}

/**
 * Remembers what the browser had no room to store until the page closes, so that reading it back
 * gives the new value. Once another tab changes the stored value, that one counts again.
 */
export function keepingFailedWrites(
  storage: KeyValueStore & Pick<Storage, 'removeItem'>,
): ClearableStore {
  const failed = new Map<string, { value: string; storedInstead: string | null }>();
  return {
    getItem: (key) => {
      const stored = storage.getItem(key);
      const write = failed.get(key);
      return write && write.storedInstead === stored ? write.value : stored;
    },
    setItem: (key, value) => {
      try {
        storage.setItem(key, value);
        failed.delete(key);
      } catch {
        failed.set(key, { value, storedInstead: storage.getItem(key) });
      }
    },
    // The browser lists what it has stored as the storage's own properties.
    keys: () => [...Object.keys(storage), ...failed.keys()],
    removeItem: (key) => {
      storage.removeItem(key);
      failed.delete(key);
    },
  };
}

export function inMemoryStore(): ClearableStore {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
    keys: () => [...values.keys()],
    removeItem: (key) => void values.delete(key),
  };
}

/** Best score per Level id. Unreadable or tampered data counts as no progress. */
export function loadBestScores(store: KeyValueStore): BestScores {
  try {
    const parsed: unknown = JSON.parse(store.getItem(bestScoresKey) ?? '{}');
    if (typeof parsed !== 'object' || parsed === null) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, number] => typeof entry[1] === 'number',
      ),
    );
  } catch {
    return {};
  }
}

/** How a Level went, for the lists. */
export function resultText(best: number | undefined): string {
  if (best === undefined) return 'Not solved';
  return best === practicedScore ? 'Solved in practice' : `Best: ${best}/100`;
}

/** Keeps the higher of the old and new score for one Level. */
export function withScore(scores: BestScores, levelId: string, score: number): BestScores {
  return { ...scores, [levelId]: Math.max(score, scores[levelId] ?? 0) };
}

/** The higher score per Level across both sets, e.g. this tab's and another tab's. */
export function mergeBestScores(first: BestScores, second: BestScores): BestScores {
  return Object.entries(second).reduce(
    (merged, [levelId, score]) => withScore(merged, levelId, score),
    first,
  );
}

/** Saves the score of a Level, an incident or a code review if it's the best yet. Returns them all. */
export function saveBestScore(store: KeyValueStore, id: string, score: number): BestScores {
  const scores = withScore(loadBestScores(store), id, score);
  persistBestScores(store, scores);
  return scores;
}

/**
 * Writes the scores for next time. If storage is full or blocked the write is dropped:
 * the scores still hold for this visit, they just won't survive a reload.
 */
export function persistBestScores(store: KeyValueStore, scores: BestScores): void {
  try {
    store.setItem(bestScoresKey, JSON.stringify(scores));
  } catch {
    // Nothing useful to do; the in-memory scores are still correct.
  }
}
