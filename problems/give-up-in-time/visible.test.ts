import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withTimeLimit } from './solution.ts';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Finishes far too late for every limit in these tests. */
const slowWork = async () => {
  await pause(300);
  return 'too late';
};

test('returns the result of work that finishes in time', async () => {
  const work = async () => {
    await pause(5);
    return 'done';
  };
  assert.equal(await withTimeLimit(work, 200), 'done');
});

test('gives up when the time runs out', async () => {
  await assert.rejects(withTimeLimit(slowWork, 20), { message: 'Gave up after 20 ms' });
});
