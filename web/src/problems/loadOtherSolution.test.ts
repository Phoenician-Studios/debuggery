import { describe, expect, it } from 'vitest';
import { problems } from '../catalog/problems.ts';
import { hasOtherSolutions, loadOtherSolution } from './loadOtherSolution.ts';
import { otherLanguages } from './otherSolution.ts';

describe('the solutions in other languages', () => {
  it.each([
    ['java', 'static int longestWithoutRepeat('],
    ['python', 'def longest_without_repeat('],
  ] as const)('download in %s', async (language, signature) => {
    const { colored } = await loadOtherSolution('no-repeats', language);
    const code = colored.map((line) => line.map(([text]) => text).join('')).join('\n');
    expect(code).toContain(signature);
  });

  it('come in every language or in none', async () => {
    const withOthers = problems.filter(({ id }) => hasOtherSolutions(id));
    expect(withOthers).not.toEqual([]);
    for (const { id } of withOthers) {
      await Promise.all(otherLanguages.map((language) => loadOtherSolution(id, language)));
    }
  });

  it('are missing for a Problem that’s about JavaScript', async () => {
    expect(hasOtherSolutions('search-as-you-type')).toBe(false);
    await expect(loadOtherSolution('search-as-you-type', 'java')).rejects.toThrow(
      'No java solution to search-as-you-type',
    );
  });
});
