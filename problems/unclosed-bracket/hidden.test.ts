import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findBadBracket } from './solution.ts';

test('text without brackets is fine, and so is no text', () => {
  assert.equal(findBadBracket('a + b'), null);
  assert.equal(findBadBracket(''), null);
});

test('a closing bracket with nothing open is the problem', () => {
  assert.equal(findBadBracket('a)'), 1);
  assert.equal(findBadBracket('(a))'), 3);
});

test('pairs that overlap are caught where they cross', () => {
  assert.equal(findBadBracket('([)]'), 2);
});

test('when several brackets stay open, the earliest one is reported', () => {
  assert.equal(findBadBracket('({['), 0);
  assert.equal(findBadBracket('(a)[b{c'), 3);
});
