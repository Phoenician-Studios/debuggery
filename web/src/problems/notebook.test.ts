import { describe, expect, it } from 'vitest';
import { inMemoryStore, type KeyValueStore } from '../bug-hunt/progress.ts';
import {
  draftedIds,
  loadDraft,
  loadLastEdited,
  loadSolved,
  saveDraft,
  saveSolved,
} from './notebook.ts';

const blockedStore: KeyValueStore = {
  getItem: () => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
};

describe('the problems notebook', () => {
  it('remembers each solved problem once', () => {
    const store = inMemoryStore();
    saveSolved(store, 'a');
    saveSolved(store, 'b');
    saveSolved(store, 'a');
    expect(loadSolved(store)).toEqual(['a', 'b']);
  });

  it.each(['not json', '{"a":1}', '[1]'])('treats %s as nothing solved', (saved) => {
    const store = inMemoryStore();
    store.setItem('debuggery.problems.solved', saved);
    expect(loadSolved(store)).toEqual([]);
  });

  it('keeps a draft for each problem, even an empty one', () => {
    const store = inMemoryStore();
    saveDraft(store, 'a', '');
    expect(loadDraft(store, 'a')).toBe('');
    expect(loadDraft(store, 'b')).toBeNull();
  });

  it('remembers which problem was edited last', () => {
    const store = inMemoryStore();
    expect(loadLastEdited(store)).toBeNull();
    saveDraft(store, 'a', 'code');
    saveDraft(store, 'b', 'code');
    expect(loadLastEdited(store)).toBe('b');
  });

  it('lists the problems with a draft, an emptied one too', () => {
    const store = inMemoryStore();
    expect(draftedIds(store)).toEqual([]);
    saveSolved(store, 'c');
    saveDraft(store, 'a', 'code');
    saveDraft(store, 'b', '');
    expect(draftedIds(store)).toEqual(['a', 'b']);
  });

  it('carries on when storage is blocked', () => {
    saveSolved(blockedStore, 'a');
    saveDraft(blockedStore, 'a', 'code');
    expect(loadSolved(blockedStore)).toEqual([]);
    expect(loadDraft(blockedStore, 'a')).toBeNull();
    expect(loadLastEdited(blockedStore)).toBeNull();
  });
});
