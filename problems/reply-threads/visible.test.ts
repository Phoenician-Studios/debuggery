import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildThreads } from './solution.ts';

test('puts a reply under the post it answers', () => {
  const threads = buildThreads([
    { id: 'a', replyTo: null, text: 'Which tent?' },
    { id: 'b', replyTo: 'a', text: 'How cold will it get?' },
  ]);
  assert.deepEqual(threads, [
    {
      id: 'a',
      replyTo: null,
      text: 'Which tent?',
      replies: [{ id: 'b', replyTo: 'a', text: 'How cold will it get?', replies: [] }],
    },
  ]);
});
