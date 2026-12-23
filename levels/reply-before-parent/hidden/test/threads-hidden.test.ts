import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildThreads, type Comment, type ThreadNode } from '../src/threads.ts';

function shape(nodes: ThreadNode[]): unknown[] {
  return nodes.map((node) => [node.id, shape(node.replies)]);
}

test('a reply to a reply, both listed before the comment, keeps its nesting', () => {
  const comments: Comment[] = [
    { id: 'c3', parentId: 'c2', body: 'Did support replace it?' },
    { id: 'c2', parentId: 'c1', body: 'Mine too.' },
    { id: 'c1', parentId: null, body: 'Strap snapped on day two.' },
  ];
  assert.deepEqual(shape(buildThreads(comments)), [['c1', [['c2', [['c3', []]]]]]]);
});

test('comments in parent-first order still work', () => {
  const comments: Comment[] = [
    { id: 'a', parentId: null, body: 'First.' },
    { id: 'b', parentId: 'a', body: 'Reply.' },
    { id: 'c', parentId: null, body: 'Second.' },
  ];
  assert.deepEqual(shape(buildThreads(comments)), [
    ['a', [['b', []]]],
    ['c', []],
  ]);
});

test('replies under one comment keep the order the API sent them in', () => {
  const comments: Comment[] = [
    { id: 'r2', parentId: 'p', body: 'Second reply.' },
    { id: 'r1', parentId: 'p', body: 'First reply.' },
    { id: 'p', parentId: null, body: 'Question.' },
    { id: 'r3', parentId: 'p', body: 'Third reply.' },
  ];
  assert.deepEqual(shape(buildThreads(comments)), [['p', [['r2', []], ['r1', []], ['r3', []]]]]);
});

test('top-level comments keep their order', () => {
  const comments: Comment[] = [
    { id: 'z', parentId: null, body: 'One.' },
    { id: 'y', parentId: null, body: 'Two.' },
  ];
  assert.deepEqual(shape(buildThreads(comments)), [
    ['z', []],
    ['y', []],
  ]);
});
