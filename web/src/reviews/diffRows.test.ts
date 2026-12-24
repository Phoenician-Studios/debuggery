import { expect, it } from 'vitest';
import { foldUnchanged, readRows } from './diffRows.ts';

it('numbers new lines as they are now, and removed ones as they were', () => {
  const rows = readRows([' one', '-two', '+zwei', '+drei', ' four']);
  expect(rows.map(({ line, kind, number, text }) => [line, kind, number, text])).toEqual([
    [1, 'same', 1, 'one'],
    [2, 'removed', 2, 'two'],
    [3, 'added', 2, 'zwei'],
    [4, 'added', 3, 'drei'],
    [5, 'same', 4, 'four'],
  ]);
});

const unchanged = (count: number) => Array.from({ length: count }, (_, index) => ` ${index}`);
const shape = (lines: string[], keep?: number[]) =>
  foldUnchanged(readRows(lines), keep).map(({ rows, isFolded }) => [rows.length, isFolded]);

it('folds long unchanged stretches and keeps some lines around a change', () => {
  expect(shape([...unchanged(20), '+new', ...unchanged(10)])).toEqual([
    [14, true],
    [13, false],
    [4, true],
  ]);
});

it('leaves short stretches open, and the lines somebody commented on', () => {
  expect(shape([...unchanged(8), '+new']).every(([, isFolded]) => !isFolded)).toBe(true);
  expect(shape([...unchanged(20), '+new'], [1])).toEqual([
    [7, false],
    [7, true],
    [7, false],
  ]);
});
