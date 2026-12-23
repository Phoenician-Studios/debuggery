import { describe, expect, it } from 'vitest';
import { contrast } from '../test/contrast.ts';
import { byDifficulty, difficulties, difficultyColors, tallyByDifficulty } from './difficulty.ts';

const levels = [
  { id: 'a', difficulty: 'hard' },
  { id: 'b', difficulty: 'easy' },
  { id: 'c', difficulty: 'easy' },
] as const;

it('sorts the easiest first', () => {
  expect(levels.toSorted(byDifficulty).map(({ id }) => id)).toEqual(['b', 'c', 'a']);
});

describe('tallyByDifficulty', () => {
  it('counts lit stars per difficulty and leaves out empty ones', () => {
    expect(tallyByDifficulty(levels, { b: 0, a: 90, elsewhere: 100 })).toEqual([
      { difficulty: 'easy', lit: 1, total: 2 },
      { difficulty: 'hard', lit: 1, total: 1 },
    ]);
  });

  it('is empty without Levels', () => {
    expect(tallyByDifficulty([], {})).toEqual([]);
  });
});

it.each(difficulties)('%s is readable as text on the lightest panel', (difficulty) => {
  const panelRaised = '#1b1d2c';
  expect(contrast(difficultyColors[difficulty], panelRaised)).toBeGreaterThan(4.5);
});

it('gets darker as Levels get harder, so the colors differ without their hue', () => {
  expect(contrast(difficultyColors.easy, difficultyColors.medium)).toBeGreaterThan(1);
  expect(contrast(difficultyColors.medium, difficultyColors.hard)).toBeGreaterThan(1.5);
});
