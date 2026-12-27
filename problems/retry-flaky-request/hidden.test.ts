import assert from 'node:assert/strict';
import { test } from 'node:test';
import { retry } from './solution.ts';

/** A request that always fails, and says which attempt it was. */
function failingRequest() {
  const startedAt: number[] = [];
  const send = async () => {
    startedAt.push(performance.now());
    throw new Error(`Attempt ${startedAt.length} failed`);
  };
  return { send, startedAt };
}

test("a request that works the first time isn't sent again", async () => {
  let calls = 0;
  await retry(async () => (calls += 1), { attempts: 3, delayMs: 1 });
  assert.equal(calls, 1);
});

test('when every attempt fails, the last error comes through', async () => {
  const { send, startedAt } = failingRequest();
  await assert.rejects(retry(send, { attempts: 3, delayMs: 1 }), /Attempt 3 failed/);
  assert.equal(startedAt.length, 3);
});

test('with one attempt there are no retries', async () => {
  const { send, startedAt } = failingRequest();
  await assert.rejects(retry(send, { attempts: 1, delayMs: 1 }), /Attempt 1 failed/);
  assert.equal(startedAt.length, 1);
});

test('the wait doubles before each new attempt', async () => {
  const { send, startedAt } = failingRequest();
  await assert.rejects(retry(send, { attempts: 3, delayMs: 40 }));
  const [first = 0, second = 0, third = 0] = startedAt;
  // Timers can fire a moment early or late, so the limits are loose.
  assert.ok(second - first >= 35, 'the first wait should be about 40 ms');
  assert.ok(third - second >= 75, 'the second wait should be about 80 ms');
});

test("there's no waiting after the last attempt", async () => {
  const { send } = failingRequest();
  const startedAt = performance.now();
  await assert.rejects(retry(send, { attempts: 1, delayMs: 400 }));
  assert.ok(performance.now() - startedAt < 300, 'it should give up straight away');
});
