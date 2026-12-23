import { describe, expect, it } from 'vitest';
import { unknownIds } from './progress.ts';

const catalog = { levels: ['a'], galaxies: ['java'], problems: ['p'] };

describe('unknownIds', () => {
  it('finds nothing wrong with progress the site knows', () => {
    const progress = { bestScores: { a: 90 }, openedGalaxies: ['java'], solvedProblems: ['p'] };
    expect(unknownIds(progress, catalog)).toEqual([]);
  });

  it('names each id that belongs to nothing, or to something else', () => {
    const progress = { bestScores: { p: 90 }, openedGalaxies: ['a'], solvedProblems: ['gone'] };
    expect(unknownIds(progress, catalog)).toEqual(['p', 'a', 'gone']);
  });
});
