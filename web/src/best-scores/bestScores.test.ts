import { describe, expect, it } from 'vitest';
import { inMemoryStore, type KeyValueStore } from '../storage/store.ts';
import {
  loadBestScores,
  mergeBestScores,
  persistBestScores,
  resultText,
  saveBestScore,
  withScore,
} from './bestScores.ts';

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

  it('saves a score next to the ones another tab saved, and never a lower one', () => {
    const store = inMemoryStore();
    persistBestScores(store, { 'off-by-one': 90, 'stale-closure': 40 });
    expect(saveBestScore(store, 'off-by-one', 50)).toEqual({
      'off-by-one': 90,
      'stale-closure': 40,
    });
    saveBestScore(store, 'stale-closure', 70);
    expect(loadBestScores(store)).toEqual({ 'off-by-one': 90, 'stale-closure': 70 });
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

it.each([
  [undefined, 'Not solved'],
  [0, 'Solved in practice'],
  [10, 'Best: 10/100'],
])('describes a best score of %s as “%s”', (best, text) => {
  expect(resultText(best)).toBe(text);
});
