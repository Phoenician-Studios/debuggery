import assert from 'node:assert/strict';
import { test } from 'node:test';
import { busiestStretch } from './solution.ts';

test('counts the visits that fall close together', () => {
  assert.equal(busiestStretch([10, 20, 30, 200], 60), 3);
});

test('no visits means nobody was there', () => {
  assert.equal(busiestStretch([], 60), 0);
});
