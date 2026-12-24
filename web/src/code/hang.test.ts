import { expect, it } from 'vitest';
import { hangOf } from './hang.ts';

it.each([
  ['', '2ch'],
  ['const total = 0;', '2ch'],
  ['    return total;', '6ch'],
])('continues %j two characters further in', (line, hang) => {
  expect(hangOf(line)).toBe(hang);
});
