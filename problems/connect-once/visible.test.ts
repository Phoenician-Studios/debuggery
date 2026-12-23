import assert from 'node:assert/strict';
import { test } from 'node:test';
import { once } from './solution.ts';

test('runs the setup on the first call only', () => {
  let runs = 0;
  const connect = once(() => {
    runs += 1;
    return 'connection';
  });

  assert.equal(connect(), 'connection');
  assert.equal(connect(), 'connection');
  assert.equal(runs, 1);
});
