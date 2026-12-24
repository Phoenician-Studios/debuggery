import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dim } from '../src/lamp.ts';

test('stops at off', () => {
  assert.equal(dim(2, 3), 0);
});

test('ignores a negative step', () => {
  assert.equal(dim(2, -1), 2);
});

test('leaves the lamp alone for a step of zero', () => {
  assert.equal(dim(2, 0), 2);
});
