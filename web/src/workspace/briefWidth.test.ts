import { expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import {
  briefWidthKey,
  briefWidths,
  loadBriefWidth,
  saveBriefWidth,
  widthAfterKey,
} from './briefWidth.ts';

const { least, usual, most } = briefWidths;

it('remembers the width', () => {
  const store = inMemoryStore();
  expect(loadBriefWidth(store)).toBe(usual);
  saveBriefWidth(store, 25);
  expect(loadBriefWidth(store)).toBe(25);
});

it.each([
  ['nonsense', usual],
  ['2', least],
  ['900', most],
])('reads %s as %i', (saved, expected) => {
  const store = inMemoryStore();
  store.setItem(briefWidthKey, saved);
  expect(loadBriefWidth(store)).toBe(expected);
});

it.each<[string, number, number | undefined]>([
  ['ArrowLeft', 20, 19],
  ['ArrowRight', 20, 21],
  ['ArrowLeft', least, least],
  ['ArrowRight', most, most],
  ['Home', 20, least],
  ['End', 20, most],
  ['Enter', 30, usual],
  ['a', 20, undefined],
])('%s at %i goes to %s', (key, width, expected) => {
  expect(widthAfterKey(key, width)).toBe(expected);
});
