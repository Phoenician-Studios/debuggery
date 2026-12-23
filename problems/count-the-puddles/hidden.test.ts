import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countPuddles } from './solution.ts';

test("touching at a corner isn't enough", () => {
  assert.equal(countPuddles(['~.', '.~']), 2);
});

test('a puddle can bend back on itself', () => {
  assert.equal(countPuddles(['~.~', '~.~', '~~~']), 1);
  assert.equal(countPuddles(['~~~', '..~', '~~~', '~..', '~~~']), 1);
});

test("the end of a row doesn't touch the start of the next", () => {
  assert.equal(countPuddles(['..~', '~..']), 2);
});

test('an empty plan has none', () => {
  assert.equal(countPuddles([]), 0);
  assert.equal(countPuddles(['', '']), 0);
});

test('copes with a whole floor under water', () => {
  const flooded = Array.from({ length: 250 }, () => '~'.repeat(400));
  assert.equal(countPuddles(flooded), 1);
});
