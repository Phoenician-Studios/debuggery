import { describe, expect, it } from 'vitest';
import type { LevelSummary } from '../levels/recording.ts';
import type { ProblemSummary } from '../problems/problem.ts';
import { levelToTry, problemsToTry } from './toTry.ts';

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

describe('levelToTry', () => {
  const levels = [
    level('dates', []),
    level('prices', ['sorting']),
    level('names', ['strings', 'sorting']),
  ];

  it('picks the first unsolved Level that the lesson explains', () => {
    expect(levelToTry({ id: 'sorting' }, levels, {})?.id).toBe('prices');
    expect(levelToTry({ id: 'sorting' }, levels, { prices: 0 })?.id).toBe('names');
  });

  it('has nothing once they’re solved, or when the lesson explains none', () => {
    expect(levelToTry({ id: 'sorting' }, levels, { prices: 80, names: 100 })).toBeUndefined();
    expect(levelToTry({ id: 'closures' }, levels, {})).toBeUndefined();
  });
});

describe('problemsToTry', () => {
  const problem = (id: string, ...concepts: ProblemSummary['concepts']): ProblemSummary => ({
    id,
    title: id,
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
