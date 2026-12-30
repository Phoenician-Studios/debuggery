import assert from 'node:assert/strict';
import { test } from 'node:test';
import { routeLine } from '../src/route.ts';

test('says how long a route is', () => {
  assert.equal(routeLine({ name: 'Blue Whale', holds: 14 }), 'Blue Whale, 14 holds');
});
