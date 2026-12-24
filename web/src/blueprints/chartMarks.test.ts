import { expect, it } from 'vitest';
import { marksFor } from './chartMarks.ts';

it('numbers the moments in order', () => {
  expect(marksFor([10, 500], 1000)).toEqual([
    { at: 10, label: '1' },
    { at: 500, label: '2' },
  ]);
});

it('puts moments that are too close together under one mark', () => {
  expect(marksFor([10, 50, 60, 500], 1000)).toEqual([
    { at: 10, label: '1–3' },
    { at: 500, label: '4' },
  ]);
});

it('has none when nothing happened', () => {
  expect(marksFor([], 1000)).toEqual([]);
});
