import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withTimeLimit } from './solution.ts';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Finishes far too late for every limit in these tests. */
const slowWork = async () => {
  await pause(300);
  return 'too late';
};

test('tells the work to stop', async () => {
  let signal: AbortSignal | undefined;
  const work = (given: AbortSignal) => {
    signal = given;
    return slowWork();
  };
  await assert.rejects(withTimeLimit(work, 20));
  assert.equal(signal?.aborted, true);
});

test('work that is done in time is never aborted', async () => {
  let signal: AbortSignal | undefined;
  const work = async (given: AbortSignal) => {
    signal = given;
    return 'done';
  };
  await withTimeLimit(work, 20);
  await pause(60);
  assert.equal(signal?.aborted, false);
});

test('work that fails in time keeps its own error', async () => {
  let signal: AbortSignal | undefined;
  const work = async (given: AbortSignal) => {
    signal = given;
    throw new Error('Not found');
  };
  await assert.rejects(withTimeLimit(work, 20), { message: 'Not found' });
  await pause(60);
  assert.equal(signal?.aborted, false);
});

test('the time limit is the reason, even if the work complains about being stopped', async () => {
  const work = (signal: AbortSignal) =>
    new Promise<string>((resolve, reject) => {
      signal.addEventListener('abort', () => reject(new Error('This operation was aborted')));
      setTimeout(() => resolve('too late'), 300);
    });
  await assert.rejects(withTimeLimit(work, 20), { message: 'Gave up after 20 ms' });
});
