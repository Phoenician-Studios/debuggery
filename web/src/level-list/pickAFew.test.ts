import { expect, it } from 'vitest';
import { pickAFew } from './pickAFew.ts';

const levels = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => ({ id }));
const idsOf = (picked: { id: string }[]) => picked.map(({ id }) => id).join('');

it('picks the first ones that are still to be solved', () => {
  expect(idsOf(pickAFew(levels, {}))).toBe('abcd');
  expect(idsOf(pickAFew(levels, { a: 100, c: 0 }))).toBe('bdef');
  expect(idsOf(pickAFew(levels, { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1 }))).toBe('g');
});

it('picks the first ones when all of them are solved', () => {
  expect(idsOf(pickAFew(levels, Object.fromEntries(levels.map(({ id }) => [id, 50]))))).toBe(
    'abcd',
  );
});

it('hides nothing when a button would save no room', () => {
  expect(idsOf(pickAFew(levels.slice(0, 5), { a: 100 }))).toBe('abcde');
});
