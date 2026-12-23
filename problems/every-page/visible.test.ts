import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchAll } from './solution.ts';

test('joins the items from every page in order', async () => {
  const pages = [
    { items: ['a', 'b'], nextCursor: 1 },
    { items: ['c', 'd'], nextCursor: 2 },
    { items: ['e'], nextCursor: null },
  ];
  const items = await fetchAll(async (cursor) => pages[cursor ?? 0], 10);
  assert.deepEqual(items, ['a', 'b', 'c', 'd', 'e']);
});
