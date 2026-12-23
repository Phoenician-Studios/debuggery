import assert from 'node:assert/strict';
import { test } from 'node:test';
import { debounce } from './solution.ts';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test('runs once, with the arguments of the last call', async () => {
  const searches: string[] = [];
  const search = debounce((text: string) => searches.push(text), 30);

  search('d');
  search('de');
  search('debug');
  assert.deepEqual(searches, [], 'nothing should run before the wait is over');

  await pause(80);
  assert.deepEqual(searches, ['debug']);
});
