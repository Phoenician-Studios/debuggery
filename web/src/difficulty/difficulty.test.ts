import { describe, expect, it } from 'vitest';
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
  const contrast =
    (luminance(difficultyColors[difficulty]) + 0.05) / (luminance(panelRaised) + 0.05);
  expect(contrast).toBeGreaterThan(4.5);
});

it('gets darker as Levels get harder, so the colors differ without their hue', () => {
  const [easy, medium, hard] = difficulties.map((each) => luminance(difficultyColors[each]) + 0.05);
  expect(Number(easy) / Number(medium)).toBeGreaterThan(1);
  expect(Number(medium) / Number(hard)).toBeGreaterThan(1.5);
});

/** Relative luminance as WCAG defines it. */
function luminance(hex: string): number {
  const channel = (start: number) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}
