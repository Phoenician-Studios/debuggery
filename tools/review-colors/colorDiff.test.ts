import { expect, it } from 'vitest';
import { colorDiff } from './colorDiff.ts';

const textOf = (path: string, lines: string[]) =>
  colorDiff(path, lines).map((line) => line.map(([text]) => text).join(''));

it('gives every line its own text back, without the sign', () => {
  const lines = [' const a = 1;', '-const b = 2;', '+const b = 3;', ' ', '+return a + b;'];
  expect(textOf('src/sum.ts', lines)).toEqual(lines.map((line) => line.slice(1)));
});

it('knows that a line is inside a comment that starts above it', () => {
  const [, inside] = colorDiff('src/sum.ts', [' /*', '-const a = 1;', '+const a = 2;', ' */']);
  expect(inside).toEqual([['const a = 1;', 'syntax-comment']]);
});

it('colors SQL as SQL', () => {
  const [line] = colorDiff('migrations/1.sql', ['+ALTER TABLE loans;']);
  expect(line?.[0]).toEqual(['ALTER', 'syntax-keyword']);
});
