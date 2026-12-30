import { describe, expect, it } from 'vitest';
import type { ProblemSummary } from '../catalog/problemSpec.ts';
import { whereToGo } from './whereToGo.ts';

const problems = ['a', 'b', 'c'].map((id): ProblemSummary => ({
  id,
  title: id,
  language: 'typescript',
  difficulty: 'easy',
  concepts: [],
}));

describe('whereToGo', () => {
  it.each<[string, string[], string | null, string | undefined]>([
    ['starts with the first', [], null, 'a'],
    ['skips what is solved', ['a'], null, 'b'],
    ['goes back to the one that was left half done', ['a'], 'c', 'c'],
    ['moves on from the one that was just solved', ['b'], 'b', 'c'],
    ['returns to a skipped one at the end', ['b', 'c'], 'c', 'a'],
    ['ignores a problem that no longer exists', [], 'gone', 'a'],
    ['has nothing to offer once all are solved', ['a', 'b', 'c'], 'c', undefined],
  ])('%s', (_name, solvedIds, lastEditedId, expected) => {
    expect(whereToGo(problems, solvedIds, lastEditedId)?.id).toBe(expected);
  });
});
