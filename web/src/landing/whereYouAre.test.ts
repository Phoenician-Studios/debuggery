import { expect, it } from 'vitest';
import { firstLevelId, levels } from '../bug-hunt/catalog.ts';
import { incidents } from '../incidents/catalog.ts';
import { whereYouAre } from './whereYouAre.ts';

it('counts solved bugs and nothing else, and goes on with one that is left', () => {
  const { solvedBugs, next } = whereYouAre({ [firstLevelId]: 80, 'charged-twice': 60 });
  expect(solvedBugs).toBe(1);
  expect(next).toBeDefined();
  expect(next?.id).not.toBe(firstLevelId);
});

it('has nothing to go on with once every bug is solved', () => {
  const all = Object.fromEntries([...levels, ...incidents].map(({ id }) => [id, 100]));
  expect(whereYouAre(all)).toEqual({
    solvedBugs: levels.length,
    next: undefined,
    nextIncident: undefined,
  });
});

it('starts with an easy incident, and moves on once that one is solved', () => {
  const first = whereYouAre({}).nextIncident;
  expect(first?.difficulty).toBe('easy');
  expect(whereYouAre({ [first?.id ?? '']: 70 }).nextIncident?.id).not.toBe(first?.id);
});
