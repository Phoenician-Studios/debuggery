import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  browserStore,
  inMemoryStore,
  keepingFailedWrites,
  loadBestScores,
  mergeBestScores,
  persistBestScores,
  resultText,
  saveBestScore,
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

describe('keepingFailedWrites', () => {
  function storageWithRoom() {
    const storage = inMemoryStore();
    const state = { isFull: false };
    const store = keepingFailedWrites({
      getItem: (key) => storage.getItem(key),
      setItem: (key, value) => {
        if (state.isFull) throw new DOMException('Full', 'QuotaExceededError');
        storage.setItem(key, value);
      },
      removeItem: (key) => storage.removeItem(key),
    });
    return { storage, state, store };
  }

  it('reads back what there was no room to store', () => {
    const { storage, state, store } = storageWithRoom();
    store.setItem('scores', 'old');
    state.isFull = true;
    store.setItem('scores', 'new');
    expect(store.getItem('scores')).toBe('new');
    expect(storage.getItem('scores')).toBe('old');
  });

  it('goes back to the stored value once another tab changes it', () => {
    const { storage, state, store } = storageWithRoom();
    state.isFull = true;
    store.setItem('scores', 'unsaved');
    storage.setItem('scores', 'from another tab');
    expect(store.getItem('scores')).toBe('from another tab');
  });

  it('stores normally again when there is room', () => {
    const { storage, state, store } = storageWithRoom();
    state.isFull = true;
    store.setItem('scores', 'unsaved');
    state.isFull = false;
    store.setItem('scores', 'saved');
    expect(store.getItem('scores')).toBe('saved');
    expect(storage.getItem('scores')).toBe('saved');
  });

  it('lists and removes a value that there was no room for', () => {
    const { state, store } = storageWithRoom();
    state.isFull = true;
    store.setItem('scores', 'unsaved');
    expect(store.keys()).toContain('scores');
    store.removeItem('scores');
    expect(store.keys()).not.toContain('scores');
    expect(store.getItem('scores')).toBeNull();
  });
});

it.each([
  [undefined, 'Not solved'],
  [0, 'Solved in practice'],
  [10, 'Best: 10/100'],
])('describes a best score of %s as “%s”', (best, text) => {
  expect(resultText(best)).toBe(text);
});
