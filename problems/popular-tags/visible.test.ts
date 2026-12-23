import assert from 'node:assert/strict';
import { test } from 'node:test';
import { popularTags } from './solution.ts';

test('puts the most used tag first', () => {
  const tags = ['node', 'css', 'css', 'git', 'css', 'node'];
  assert.deepEqual(popularTags(tags, 2), ['css', 'node']);
});

test('returns every tag when there are fewer than the limit', () => {
  assert.deepEqual(popularTags(['css'], 5), ['css']);
});
