import { expect, it } from 'vitest';
import { filtersHref, isFiltered, noFilters, parseFilters } from './filters.ts';

it('survives the trip through the address', () => {
  const filters = {
    search: 'race condition & more',
    language: 'typescript',
    skill: 'concurrency',
    difficulty: 'hard',
    minutes: '8',
    progress: 'unsolved',
  } as const;
  expect(parseFilters(filtersHref(filters))).toEqual(filters);
});

it('keeps the plain address when nothing is filtered', () => {
  expect(filtersHref(noFilters)).toBe('/#/bugs');
  expect(filtersHref({ ...noFilters, search: '  ' })).toBe('/#/bugs');
  expect(isFiltered(noFilters)).toBe(false);
  expect(isFiltered({ ...noFilters, difficulty: 'easy' })).toBe(true);
});

it('ignores values that aren’t choices', () => {
  expect(parseFilters('/#/bugs?language=cobol&minutes=7&skill=&other=1')).toEqual(noFilters);
});
