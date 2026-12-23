import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasChanged } from './solution.ts';

test('the same values in another object are no change', () => {
  assert.equal(hasChanged({ name: 'Zoe', tags: ['a'] }, { name: 'Zoe', tags: ['a'] }), false);
});

test('sees a change deep inside', () => {
  const saved = { address: { city: 'Ghent', lines: ['Dock 1'] } };
  assert.equal(hasChanged(saved, { address: { city: 'Ghent', lines: ['Dock 2'] } }), true);
  assert.equal(hasChanged(saved, { address: { city: 'Bruges', lines: ['Dock 1'] } }), true);
});
