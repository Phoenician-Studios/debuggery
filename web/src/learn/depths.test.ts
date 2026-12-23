import { describe, expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { depths, readSavedDepth, saveDepth } from './depths.ts';

describe('the saved depth', () => {
  it('shows everything until the reader chooses', () => {
    expect(readSavedDepth(inMemoryStore())).toBeUndefined();
  });

  it.each([...depths.map(({ id }) => id), undefined])('remembers %s', (depth) => {
    const store = inMemoryStore();
    saveDepth(store, 'basics');
    saveDepth(store, depth);
    expect(readSavedDepth(store)).toBe(depth);
  });

  it('ignores a depth it does not know', () => {
    const store = inMemoryStore();
    store.setItem('debuggery.learn.depth', 'abyss');
    expect(readSavedDepth(store)).toBeUndefined();
  });
});
