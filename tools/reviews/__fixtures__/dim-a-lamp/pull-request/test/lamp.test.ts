import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brightest, dim } from '../src/lamp.ts';

test('dims the lamp', () => {
  assert.equal(dim(brightest, 3), 7);
});
