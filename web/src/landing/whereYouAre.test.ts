import { expect, it } from 'vitest';
import { firstLevelId, levels } from '../bug-hunt/catalog.ts';
import { whereYouAre } from './whereYouAre.ts';

it('counts solved bugs and nothing else, and goes on with one that is left', () => {
  const { solvedBugs, next } = whereYouAre({ [firstLevelId]: 80, 'charged-twice': 60 });
  expect(solvedBugs).toBe(1);
  expect(next).toBeDefined();
  expect(next?.id).not.toBe(firstLevelId);
});

it('has nothing to go on with once every bug is solved', () => {
  const all = Object.fromEntries(levels.map(({ id }) => [id, 100]));
  expect(whereYouAre(all)).toEqual({ solvedBugs: levels.length, next: undefined });
});
