import { expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { loadSolvedBlueprints, saveSolvedBlueprint } from './solved.ts';

it('remembers each solved Blueprint once', () => {
  const store = inMemoryStore();
  expect(loadSolvedBlueprints(store)).toEqual([]);
  saveSolvedBlueprint(store, 'ticket-sale');
  saveSolvedBlueprint(store, 'ticket-sale');
  expect(loadSolvedBlueprints(store)).toEqual(['ticket-sale']);
});
