import assert from 'node:assert/strict';
import { test } from 'node:test';
import { once } from './solution.ts';

test('nothing runs until the first call', () => {
  let runs = 0;
  once(() => (runs += 1));
  assert.equal(runs, 0);
});

test('setup that returns undefined still runs only once', () => {
  let runs = 0;
  const start = once(() => {
    runs += 1;
  });
  start();
  start();
  assert.equal(runs, 1);
});

test('setup that failed is tried again on the next call', () => {
  let attempts = 0;
  const connect = once(() => {
    attempts += 1;
    if (attempts === 1) throw new Error('Database is starting');
    return 'connection';
  });

  assert.throws(connect, /Database is starting/);
  assert.equal(connect(), 'connection');
  assert.equal(connect(), 'connection');
  assert.equal(attempts, 2);
});

test('two wrapped functions keep separate results', () => {
  const first = once(() => 'first');
  const second = once(() => 'second');
  assert.equal(first(), 'first');
  assert.equal(second(), 'second');
});
