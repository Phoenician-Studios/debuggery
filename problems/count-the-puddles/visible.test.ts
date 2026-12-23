import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countPuddles } from './solution.ts';

test('counts two puddles of different shapes', () => {
  assert.equal(countPuddles(['~~..', '~..~', '...~']), 2);
});

test('a dry floor has none', () => {
  assert.equal(countPuddles(['...', '...']), 0);
});
