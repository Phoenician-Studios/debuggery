import { expect, it } from 'vitest';
import { isPlayable } from './plays.ts';

const catalog = { levels: ['off-by-one'], problems: ['chunk'], blueprints: ['ticket-sale'] };

it.each([
  ['off-by-one', true],
  ['chunk', true],
  ['ticket-sale', true],
  ['made-up', false],
])('says whether the site has %s: %s', (item, expected) => {
  expect(isPlayable(item, catalog)).toBe(expected);
});
