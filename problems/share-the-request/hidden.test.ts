import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shareRequests } from './solution.ts';

/** Requests that finish only when the test says so. */
function server() {
  const asked: string[] = [];
  const open: { answer: (value: string) => void; fail: (error: Error) => void }[] = [];
  const load = (key: string) => {
    asked.push(key);
    return new Promise<string>((answer, fail) => open.push({ answer, fail }));
  };
  return { load, asked, open };
}

test('a later call starts a new request', async () => {
  const { load, asked, open } = server();
  const loadUser = shareRequests(load);
  const first = loadUser('7');
  open[0]?.answer('Remy');
  assert.equal(await first, 'Remy');

  const second = loadUser('7');
  assert.deepEqual(asked, ['7', '7']);
  open[1]?.answer('Remy B.');
  assert.equal(await second, 'Remy B.');
});

test('everyone who shared a failed request gets the error', async () => {
  const { load, asked, open } = server();
  const loadUser = shareRequests(load);
  const calls = Promise.allSettled([loadUser('7'), loadUser('7')]);
  assert.deepEqual(asked, ['7']);
  open[0]?.fail(new Error('offline'));
  const statuses = (await calls).map(({ status }) => status);
  assert.deepEqual(statuses, ['rejected', 'rejected']);
});

test('after a failure, the next call tries again', async () => {
  const { load, asked, open } = server();
  const loadUser = shareRequests(load);
  const first = loadUser('7');
  open[0]?.fail(new Error('offline'));
  await assert.rejects(first, /offline/);

  const second = loadUser('7');
  assert.deepEqual(asked, ['7', '7']);
  open[1]?.answer('Remy');
  assert.equal(await second, 'Remy');
});

test("one request finishing doesn't end the others", async () => {
  const { load, asked, open } = server();
  const loadUser = shareRequests(load);
  const seven = loadUser('7');
  const eight = loadUser('8');
  open[0]?.answer('Remy');
  await seven;

  const eightAgain = loadUser('8');
  assert.deepEqual(asked, ['7', '8']);
  open[1]?.answer('Sam');
  assert.deepEqual(await Promise.all([eight, eightAgain]), ['Sam', 'Sam']);
});
