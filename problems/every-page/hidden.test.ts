import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchAll } from './solution.ts';

test('one page is fetched once', async () => {
  const cursors: (number | null)[] = [];
  const items = await fetchAll(async (cursor) => {
    cursors.push(cursor);
    return { items: [1, 2], nextCursor: null };
  }, 10);
  assert.deepEqual(items, [1, 2]);
  assert.deepEqual(cursors, [null]);
});

test('an empty page in the middle is not the end', async () => {
  const pages = [
    { items: ['a'], nextCursor: 1 },
    { items: [], nextCursor: 2 },
    { items: ['b'], nextCursor: null },
  ];
  assert.deepEqual(await fetchAll(async (cursor) => pages[cursor ?? 0], 10), ['a', 'b']);
});

test('a cursor of 0 is a real cursor', async () => {
  const items = await fetchAll(
    async (cursor) =>
      cursor === null
        ? { items: ['newest'], nextCursor: 0 }
        : { items: ['oldest'], nextCursor: null },
    10,
  );
  assert.deepEqual(items, ['newest', 'oldest']);
});

test('exactly maxPages pages is allowed', async () => {
  const pages = [
    { items: ['a'], nextCursor: 1 },
    { items: ['b'], nextCursor: null },
  ];
  assert.deepEqual(await fetchAll(async (cursor) => pages[cursor ?? 0], 2), ['a', 'b']);
});

test('an API that never ends is stopped at the page limit', async () => {
  let calls = 0;
  const endless = async () => {
    calls += 1;
    // Far past the limit, let the loop end so the test can report what happened.
    return { items: [calls], nextCursor: calls < 50 ? 7 : null };
  };
  await assert.rejects(fetchAll(endless, 5));
  assert.equal(calls, 5);
});
