import { expect, it } from 'vitest';
import { columnsCutOff, nextLeft } from './tableView.ts';

const columns = [
  { name: 'id', left: 0, right: 80 },
  { name: 'status', left: 80, right: 200 },
  { name: 'charged_at', left: 200, right: 400 },
];

it('names the columns that are cut off, also when only a part is', () => {
  expect(columnsCutOff(columns, { left: 0, right: 150 })).toEqual(['status', 'charged_at']);
});

it('names none when the last column ends at the edge, give or take a rounded pixel', () => {
  expect(columnsCutOff(columns, { left: 150, right: 399.4 })).toEqual([]);
});

it('goes on with the first column that is cut off, clear of the faded edge', () => {
  expect(nextLeft(columns, { left: 0, right: 150 })).toBe(56);
});

it('goes on inside a column that is wider than the view', () => {
  expect(nextLeft(columns, { left: 176, right: 326 })).toBe(302);
});

it('goes back to the start from the end', () => {
  expect(nextLeft(columns, { left: 250, right: 400 })).toBe(0);
});
