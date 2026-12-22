import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  browserStore,
  inMemoryStore,
  loadBestScores,
  mergeBestScores,
  persistBestScores,
  withScore,
  type KeyValueStore,
} from './progress.ts';

describe('best scores', () => {
  it('starts empty', () => {
    expect(loadBestScores(inMemoryStore())).toEqual({});
  });

  it('keeps the higher score', () => {
    const scores = withScore(withScore({}, 'pagination-gap', 70), 'pagination-gap', 40);
    expect(scores).toEqual({ 'pagination-gap': 70 });
  });

  it('merges two sets of scores, keeping the higher one per Level', () => {
    const merged = mergeBestScores({ a: 70, b: 20 }, { b: 90, c: 40 });
    expect(merged).toEqual({ a: 70, b: 90, c: 40 });
  });

  it('round-trips through storage', () => {
    const store = inMemoryStore();
    persistBestScores(store, { 'pagination-gap': 70 });
    expect(loadBestScores(store)).toEqual({ 'pagination-gap': 70 });
  });

  it('treats unreadable data as no progress', () => {
    const store = inMemoryStore();
    store.setItem('debuggery.bug-hunt.best-scores', 'not json');
    expect(loadBestScores(store)).toEqual({});
  });

  it('shrugs off a store that refuses to save', () => {
    const fullStore: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(() => persistBestScores(fullStore, { 'pagination-gap': 90 })).not.toThrow();
  });
});

describe('browserStore', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('falls back to memory when the browser blocks localStorage', () => {
    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new Error('SecurityError');
      },
    });
    const store = browserStore();
    store.setItem('key', 'value');
    expect(store.getItem('key')).toBe('value');
  });
});
