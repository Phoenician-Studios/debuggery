import { expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import {
  forgetMarks,
  hasMarks,
  isAnswered,
  loadMarks,
  markOf,
  saveMarks,
  withMark,
} from './selfMarks.ts';

const noMarks = { had: [], again: [] };

it('gives a question one mark, the latest, at the end of its list', () => {
  const first = withMark(withMark(noMarks, 'a', 'again'), 'b', 'again');
  expect(first).toEqual({ had: [], again: ['a', 'b'] });
  expect(withMark(first, 'a', 'again')).toEqual({ had: [], again: ['b', 'a'] });
  expect(withMark(first, 'a', 'had')).toEqual({ had: ['a'], again: ['b'] });
});

it('tells which mark a question has', () => {
  const marks = { had: ['a'], again: ['b'] };
  expect(markOf(marks, 'a')).toBe('had');
  expect(markOf(marks, 'b')).toBe('again');
  expect(markOf(marks, 'c')).toBeUndefined();
  expect(['a', 'b', 'c'].filter((id) => isAnswered(marks, id))).toEqual(['a', 'b']);
});

it('keeps the marks in the browser until they’re reset', () => {
  const store = inMemoryStore();
  expect(loadMarks(store)).toEqual(noMarks);
  saveMarks(store, { had: ['a'], again: ['b'] });
  expect(loadMarks(store)).toEqual({ had: ['a'], again: ['b'] });
  forgetMarks(store);
  expect(loadMarks(store)).toEqual(noMarks);
});

it.each([
  [{ had: ['a'], again: [] }, true],
  [{ had: [], again: ['b'] }, true],
  [noMarks, false],
])('knows whether anything is marked: %j', (marks, expected) => {
  const store = inMemoryStore();
  saveMarks(store, marks);
  expect(hasMarks(store)).toBe(expected);
});
