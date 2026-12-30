import { describe, expect, it } from 'vitest';
import type { ProblemSummary } from '../catalog/problemSpec.ts';
import { noFilters } from '../level-list/filters.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { bugsToTry, problemsToTry } from './toTry.ts';

const level = (id: string, lessons: string[]): LevelSummary => ({
  id,
  title: id,
  language: 'javascript',
  difficulty: 'easy',
  topics: [],
  concepts: ['sorting'],
  lessons,
  minutes: 4,
});

describe('bugsToTry', () => {
  const levels = [
    level('prices', ['sorting']),
    level('names', []),
    { ...level('leak', []), concepts: ['memory' as const] },
    { ...level('beans', ['spring-beans']), language: 'java' as const },
  ];
  const lesson = { id: 'sorting' };

  it('lists the unsolved bugs of the same language and skill, without naming one', () => {
    expect(bugsToTry(lesson, levels, {})).toEqual({
      ...noFilters,
      language: 'javascript',
      skill: 'fundamentals',
      progress: 'unsolved',
    });
  });

  it('lists more when that would leave a single bug', () => {
    expect(bugsToTry(lesson, levels, { names: 0 })).toEqual({
      ...noFilters,
      language: 'javascript',
      progress: 'unsolved',
    });
    expect(bugsToTry({ id: 'spring-beans' }, levels, {})).toEqual({
      ...noFilters,
      progress: 'unsolved',
    });
    expect(bugsToTry(lesson, levels, { names: 0, leak: 0, beans: 0 })).toBeUndefined();
  });

  it('has nothing once they’re solved, or when the lesson explains none', () => {
    expect(bugsToTry(lesson, levels, { prices: 80 })).toBeUndefined();
    expect(bugsToTry({ id: 'closures' }, levels, {})).toBeUndefined();
  });
});

describe('problemsToTry', () => {
  const problem = (id: string, ...concepts: ProblemSummary['concepts']): ProblemSummary => ({
    id,
    title: id,
    language: 'typescript',
    difficulty: 'easy',
    concepts,
  });
  const problems = [
    problem('a', 'sorting'),
    problem('b', 'graphs'),
    problem('c', 'sorting'),
    problem('d', 'sorting', 'arrays'),
    problem('e', 'sorting'),
  ];
  const lesson = { concepts: ['sorting' as const, 'arrays' as const] };
  const ids = (solved: string[]) => problemsToTry(lesson, problems, solved).map(({ id }) => id);

  it('lists three at most, the closest first', () => {
    expect(ids([])).toEqual(['d', 'a', 'c']);
  });

  it('puts solved ones after the rest', () => {
    expect(ids(['d', 'a'])).toEqual(['c', 'e', 'd']);
  });
});
