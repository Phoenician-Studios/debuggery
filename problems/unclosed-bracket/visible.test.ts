import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findBadBracket } from './solution.ts';

test('returns null when every bracket matches', () => {
  assert.equal(findBadBracket('sum(a[1], {b})'), null);
});

test('points at a closing bracket of the wrong kind', () => {
  assert.equal(findBadBracket('sum(a[1)'), 7);
});

test('points at a bracket that is never closed', () => {
  assert.equal(findBadBracket('max(a, b'), 3);
});
