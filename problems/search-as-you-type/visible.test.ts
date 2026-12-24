import assert from 'node:assert/strict';
import { test } from 'node:test';
import { debounce } from './solution.ts';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Waits for something to happen, however long a busy machine takes over it. */
async function until(hasHappened: () => boolean) {
  for (let waited = 0; !hasHappened() && waited < 1000; waited += 5) await pause(5);
}

test('runs once, with the arguments of the last call', async () => {
  const searches: string[] = [];
  const search = debounce((text: string) => searches.push(text), 30);

  search('d');
  search('de');
  search('debug');
  assert.deepEqual(searches, [], 'nothing should run before the wait is over');

  await until(() => searches.length > 0);
  await pause(80); // Long enough for a second run to show up.
  assert.deepEqual(searches, ['debug']);
});
