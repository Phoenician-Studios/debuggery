import { describe, expect, it } from 'vitest';
import { inMemoryStore } from '../storage/store.ts';
import { depths } from '../subjects/depth.ts';
import { readChosenDepth, saveChosenDepth } from './chosenDepth.ts';

describe('the chosen depth', () => {
  it('shows everything until the reader chooses', () => {
    expect(readChosenDepth(inMemoryStore())).toBeUndefined();
  });

  it.each([...depths, undefined])('remembers %s', (depth) => {
    const store = inMemoryStore();
    saveChosenDepth(store, 'basics');
    saveChosenDepth(store, depth);
    expect(readChosenDepth(store)).toBe(depth);
  });

  it('ignores a depth it does not know', () => {
    const store = inMemoryStore();
    store.setItem('debuggery.learn.depth', 'abyss');
    expect(readChosenDepth(store)).toBeUndefined();
  });
});
