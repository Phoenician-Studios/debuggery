import { expect, it } from 'vitest';
import { inMemoryStore } from './progress.ts';
import { loadIsScored, saveIsScored, scoredChoiceKey } from './scoredChoice.ts';

it('has someone new practice, and someone with scores go on scoring', () => {
  const store = inMemoryStore();
  expect(loadIsScored(store, {})).toBe(false);
  expect(loadIsScored(store, { a: 0 })).toBe(false);
  expect(loadIsScored(store, { a: 0, b: 10 })).toBe(true);
});

it('goes by what the player chose', () => {
  const store = inMemoryStore();
  saveIsScored(store, true);
  expect(loadIsScored(store, {})).toBe(true);
  saveIsScored(store, false);
  expect(loadIsScored(store, { a: 90 })).toBe(false);
  store.setItem(scoredChoiceKey, 'maybe');
  expect(loadIsScored(store, { a: 90 })).toBe(true);
});
