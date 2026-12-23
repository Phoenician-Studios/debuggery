import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLoader } from './solution.ts';

const names = new Map([
  ['a1', 'Ana'],
  ['b2', 'Bo'],
]);

test('two lookups in a row share one request', async () => {
  const requests: string[][] = [];
  const load = createLoader(async (ids) => {
    requests.push([...ids]);
    return names;
  });
  assert.deepEqual(await Promise.all([load('a1'), load('b2')]), ['Ana', 'Bo']);
  assert.deepEqual(requests, [['a1', 'b2']]);
});
