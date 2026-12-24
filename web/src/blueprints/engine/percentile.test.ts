import { describe, expect, it } from 'vitest';
import { percentile } from './percentile.ts';

describe('percentile', () => {
  it.each<[string, number[], number, number]>([
    ['nothing', [], 0.95, 0],
    ['one number', [7], 0.95, 7],
    ['numbers in any order', [10, 2, 9], 0.5, 9],
    ['a share that lands between two numbers', [1, 2, 3, 4], 0.6, 3],
    ['all of them', [3, 1, 2], 1, 3],
  ])('handles %s', (_name, values, share, expected) => {
    expect(percentile(values, share)).toBe(expected);
  });

  it('leaves the numbers as they were', () => {
    const values = [3, 1, 2];
    percentile(values, 0.95);
    expect(values).toEqual([3, 1, 2]);
  });
});
