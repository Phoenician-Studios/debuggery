import { expect, it } from 'vitest';
import { problems } from '../problems/catalog.ts';
import { firstLevelId, levels } from './catalog.ts';

it('opens the list of Levels with the one newcomers are sent to', () => {
  expect(levels[0]?.id).toBe(firstLevelId);
});

it.each([
  ['Levels', levels],
  ['Problems', problems],
])('lists %s from easy to hard', (_, list) => {
  const difficulties = list.map(({ difficulty }) => difficulty);
  expect([...new Set(difficulties)]).toEqual(['easy', 'medium', 'hard']);
  expect(difficulties).toEqual(
    [...new Set(difficulties)].flatMap((one) => difficulties.filter((each) => each === one)),
  );
});
