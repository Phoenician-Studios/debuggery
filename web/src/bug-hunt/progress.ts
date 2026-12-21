const storageKey = 'debuggery.bug-hunt.best-scores';

/** The part of the browser's Storage API this needs, so tests can pass a plain object. */
export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

export type BestScores = Readonly<Record<string, number>>;

/** Best score per Level id. Unreadable or tampered data counts as no progress. */
export function loadBestScores(store: KeyValueStore): BestScores {
  try {
    const parsed: unknown = JSON.parse(store.getItem(storageKey) ?? '{}');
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

/** Keeps the higher of the old and new score, and returns the updated scores. */
export function saveScore(store: KeyValueStore, levelId: string, score: number): BestScores {
  const scores = loadBestScores(store);
  const best = Math.max(score, scores[levelId] ?? 0);
  const updated = { ...scores, [levelId]: best };
  try {
    store.setItem(storageKey, JSON.stringify(updated));
  } catch {
    // Storage can be full or blocked (private browsing). Progress just won't persist.
  }
  return updated;
}
