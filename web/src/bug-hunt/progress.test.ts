import { describe, expect, it } from 'vitest';
import { loadBestScores, saveScore, type KeyValueStore } from './progress.ts';

function memoryStore(initial: Record<string, string> = {}): KeyValueStore {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
  };
}

describe('best scores', () => {
  it('starts empty', () => {
    expect(loadBestScores(memoryStore())).toEqual({});
  });

  it('keeps the higher score', () => {
    const store = memoryStore();
    saveScore(store, 'pagination-gap', 70);
    saveScore(store, 'pagination-gap', 40);
    expect(loadBestScores(store)).toEqual({ 'pagination-gap': 70 });
  });

  it('treats unreadable data as no progress', () => {
    const store = memoryStore({ 'debuggery.bug-hunt.best-scores': 'not json' });
    expect(loadBestScores(store)).toEqual({});
  });

  it('still returns the new score when storage refuses to save', () => {
    const store: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(saveScore(store, 'pagination-gap', 90)).toEqual({ 'pagination-gap': 90 });
  });
});
