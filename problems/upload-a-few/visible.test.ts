import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mapWithLimit } from './solution.ts';

test('uploads everything and returns the results', async () => {
  const links = await mapWithLimit(['beach', 'forest', 'city'], 2, async (photo) => `/${photo}`);
  assert.deepEqual(links, ['/beach', '/forest', '/city']);
});

test('nothing to upload gives an empty list', async () => {
  assert.deepEqual(await mapWithLimit([], 2, async (photo) => photo), []);
});
