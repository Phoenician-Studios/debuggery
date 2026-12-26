import { expect, it } from 'vitest';
import { nextInList } from './nextInList.ts';

const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
const nextAfter = (id: string, done: string[] = []) =>
  nextInList(items, id, (each) => done.includes(each))?.id;

it('goes on down the list, past what’s done', () => {
  expect(nextAfter('a')).toBe('b');
  expect(nextAfter('a', ['b'])).toBe('c');
});

it('goes back to what was skipped, and never to the same one', () => {
  expect(nextAfter('c')).toBe('a');
  expect(nextAfter('b', ['c'])).toBe('a');
  expect(nextAfter('b', ['a', 'c'])).toBeUndefined();
});
