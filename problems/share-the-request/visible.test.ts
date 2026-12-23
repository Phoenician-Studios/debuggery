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

test('three callers at once share one request', async () => {
  const { load, asked, open } = server();
  const loadUser = shareRequests(load);
  const all = Promise.all([loadUser('7'), loadUser('7'), loadUser('7')]);
  assert.deepEqual(asked, ['7']);
  open[0]?.answer('Remy');
  assert.deepEqual(await all, ['Remy', 'Remy', 'Remy']);
});

test('different keys get their own request', async () => {
  const { load, asked, open } = server();
  const loadUser = shareRequests(load);
  const both = Promise.all([loadUser('7'), loadUser('8')]);
  assert.deepEqual(asked, ['7', '8']);
  open[0]?.answer('Remy');
  open[1]?.answer('Sam');
  assert.deepEqual(await both, ['Remy', 'Sam']);
});
