import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildThreads, type Post, type Thread } from './solution.ts';

const post = (id: string, replyTo: string | null = null): Post => ({ id, replyTo, text: id });

/** The shape of the threads with only the ids, such as "a(b(c) d)". */
const outline = (threads: readonly Thread[]): string =>
  threads
    .map(({ id, replies }) => (replies.length > 0 ? `${id}(${outline(replies)})` : id))
    .join(' ');

test('no posts gives no threads', () => {
  assert.deepEqual(buildThreads([]), []);
});

test('replies can have replies, and every level keeps its order', () => {
  const posts = [post('a'), post('b', 'a'), post('c', 'b'), post('d', 'a'), post('e')];
  assert.equal(outline(buildThreads(posts)), 'a(b(c) d) e');
});

test('a reply can be listed before the post it answers', () => {
  assert.equal(outline(buildThreads([post('c', 'b'), post('b', 'a'), post('a')])), 'a(b(c))');
});

test('a reply to a deleted post moves to the top level, with its own replies', () => {
  const posts = [post('a'), post('b', 'deleted'), post('c', 'b')];
  assert.equal(outline(buildThreads(posts)), 'a b(c)');
});

test('the posts you pass in stay as they were', () => {
  const posts = [post('a'), post('b', 'a')];
  buildThreads(posts);
  assert.deepEqual(posts, [post('a'), post('b', 'a')]);
});

test('handles 20,000 posts in half a second', () => {
  // Every reply answers one of the last 100 posts.
  const posts = Array.from({ length: 20_000 }, (_, i) =>
    post(`${i}`, i < 19_900 ? `${19_900 + (i % 100)}` : null),
  );
  const start = performance.now();
  const threads = buildThreads(posts);
  const took = Math.round(performance.now() - start);
  assert.equal(threads.length, 100);
  assert.ok(threads.every(({ replies }) => replies.length === 199));
  assert.ok(took < 500, `took ${took} ms`);
});
