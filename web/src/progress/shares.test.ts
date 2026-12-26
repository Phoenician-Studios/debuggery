import { expect, it } from 'vitest';
import { countOf, sharesOf } from './shares.ts';

it('counts the parts of each difficulty, easiest first', () => {
  const parts = [
    { id: 'a', difficulty: 'hard', isDone: false },
    { id: 'b', difficulty: 'easy', isDone: true },
    { id: 'c', difficulty: 'easy', isDone: false },
  ] as const;
  expect(sharesOf(parts, 'Labs')).toEqual([
    { name: 'Easy', difficulty: 'easy', done: 1, total: 2 },
    { name: 'Hard', difficulty: 'hard', done: 0, total: 1 },
  ]);
});

it('puts the parts without a difficulty last, under the name they are given', () => {
  const parts = [
    { id: 'a', isDone: true },
    { id: 'b', difficulty: 'medium', isDone: true },
    { id: 'c', isDone: false },
  ] as const;
  expect(sharesOf(parts, 'Labs')).toEqual([
    { name: 'Medium', difficulty: 'medium', done: 1, total: 1 },
    { name: 'Labs', done: 1, total: 2 },
  ]);
});

it('has no shares when there are no parts', () => {
  expect(sharesOf([], 'Labs')).toEqual([]);
});

it('counts how many parts are done', () => {
  const parts = [{ isDone: true }, { isDone: false }, { isDone: true }];
  expect(countOf(parts)).toEqual({ done: 2, total: 3 });
});
