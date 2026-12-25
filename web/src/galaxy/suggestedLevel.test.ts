import { expect, it } from 'vitest';
import { firstLevelId, levels } from '../bug-hunt/catalog.ts';
import { chartGalaxies } from './chart.ts';
import { chartedGalaxies } from './galaxies.ts';
import { suggestedLevel } from './suggestedLevel.ts';

const chart = chartGalaxies(chartedGalaxies, levels);
const javaIds = levels.filter(({ language }) => language === 'java').map(({ id }) => id);
const solved = (ids: readonly string[]) => Object.fromEntries(ids.map((id) => [id, 80]));

it('starts a newcomer with the first Level', () => {
  expect(suggestedLevel(chart, {})?.id).toBe(firstLevelId);
  expect(suggestedLevel(chart, {}, 'javascript')?.id).toBe(firstLevelId);
});

it('starts a galaxy with one of its own easy Levels, however many are solved elsewhere', () => {
  const easyJava = { language: 'java', difficulty: 'easy' };
  expect(suggestedLevel(chart, {}, 'java')).toMatchObject(easyJava);
  expect(suggestedLevel(chart, solved([firstLevelId]), 'java')).toMatchObject(easyJava);
});

it('goes on with the next star of the galaxy', () => {
  const [first = '', ...others] = javaIds;
  expect(others).toContain(suggestedLevel(chart, solved([first]), 'java')?.id);
});

it('leaves a finished galaxy, and has nothing left at the very end', () => {
  expect(suggestedLevel(chart, solved(javaIds), 'java')?.language).not.toBe('java');
  expect(suggestedLevel(chart, solved(levels.map(({ id }) => id)), 'java')).toBeUndefined();
});

it('ignores a galaxy without Levels', () => {
  expect(suggestedLevel(chart, {}, 'rust')?.id).toBe(firstLevelId);
});
