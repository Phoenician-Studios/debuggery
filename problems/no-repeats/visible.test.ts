import assert from 'node:assert/strict';
import { test } from 'node:test';
import { longestWithoutRepeat } from './solution.ts';

test('counts the whole list when nothing repeats', () => {
  assert.equal(longestWithoutRepeat(['Drift', 'Ember', 'Coast']), 3);
});

test('a song played twice in a row ends the stretch', () => {
  assert.equal(longestWithoutRepeat(['Drift', 'Drift', 'Drift']), 1);
});
