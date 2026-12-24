import assert from 'node:assert/strict';
import { test } from 'node:test';
import { debounce } from './solution.ts';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Waits for something to happen, however long a busy machine takes over it. */
async function until(hasHappened: () => boolean) {
  for (let waited = 0; !hasHappened() && waited < 1000; waited += 5) await pause(5);
}

test('a new call starts the wait again', async () => {
  const searches: string[] = [];
  const search = debounce((text: string) => searches.push(text), 200);

  search('a');
  await pause(50);
  search('ab');
  const calledAt = performance.now();
  await until(() => searches.length > 0);
  const waited = performance.now() - calledAt;
  await pause(250); // Long enough for a second run to show up.
  assert.deepEqual(searches, ['ab']);
  assert.ok(waited > 190, `it should wait 200 ms after the second call, and waited ${waited} ms`);
});

test('it can run again after it has run', async () => {
  const searches: string[] = [];
  const search = debounce((text: string) => searches.push(text), 20);

  search('first');
  await until(() => searches.length === 1);
  search('second');
  await until(() => searches.length === 2);
  await pause(60);
  assert.deepEqual(searches, ['first', 'second']);
});

test('cancel drops the call that is waiting', async () => {
  const searches: string[] = [];
  const search = debounce((text: string) => searches.push(text), 20);

  search.cancel();
  search('gone');
  search.cancel();
  await pause(60);
  assert.deepEqual(searches, []);

  search('back');
  await until(() => searches.length > 0);
  await pause(60);
  assert.deepEqual(searches, ['back']);
});

test("two debounced functions don't get in each other's way", async () => {
  const calls: string[] = [];
  const save = debounce(() => calls.push('save'), 20);
  const search = debounce(() => calls.push('search'), 20);

  save();
  search();
  await until(() => calls.length === 2);
  await pause(60);
  assert.deepEqual(calls.sort(), ['save', 'search']);
});
