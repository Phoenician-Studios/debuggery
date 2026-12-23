import assert from 'node:assert/strict';
import { test } from 'node:test';
import { debounce } from './solution.ts';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test('a new call starts the wait again', async () => {
  const searches: string[] = [];
  const search = debounce((text: string) => searches.push(text), 100);

  search('a');
  await pause(60);
  search('ab');
  await pause(60);
  assert.deepEqual(searches, [], 'the second call came 60 ms ago, so it should still be waiting');

  await pause(100);
  assert.deepEqual(searches, ['ab']);
});

test('it can run again after it has run', async () => {
  const searches: string[] = [];
  const search = debounce((text: string) => searches.push(text), 20);

  search('first');
  await pause(60);
  search('second');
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
  await pause(60);
  assert.deepEqual(searches, ['back']);
});

test("two debounced functions don't get in each other's way", async () => {
  const calls: string[] = [];
  const save = debounce(() => calls.push('save'), 20);
  const search = debounce(() => calls.push('search'), 20);

  save();
  search();
  await pause(60);
  assert.deepEqual(calls.sort(), ['save', 'search']);
});
