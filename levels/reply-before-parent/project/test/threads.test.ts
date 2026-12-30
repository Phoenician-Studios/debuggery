import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildThreads } from '../src/threads.ts';

test('a reply listed before its comment still shows under it', () => {
  const threads = buildThreads([
    { id: 'c2', parentId: 'c1', body: 'Same here, the zipper broke after a week.' },
    { id: 'c1', parentId: null, body: 'Has the zipper broken for anyone else?' },
  ]);

  assert.equal(threads.length, 1);
  assert.deepEqual(
    threads[0].replies.map((reply) => reply.id),
    ['c2'],
  );
});
