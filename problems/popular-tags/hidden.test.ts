import assert from 'node:assert/strict';
import { test } from 'node:test';
import { popularTags } from './solution.ts';

test('no tags gives an empty list', () => {
  assert.deepEqual(popularTags([], 3), []);
});

test('tags used equally often are in alphabetical order', () => {
  assert.deepEqual(popularTags(['vue', 'css', 'node'], 3), ['css', 'node', 'vue']);
});

test('ties are settled before the list is cut to the limit', () => {
  assert.deepEqual(popularTags(['vue', 'node', 'css', 'node'], 2), ['node', 'css']);
});

test('a tag can share its name with something built into JavaScript', () => {
  const tags = ['constructor', 'constructor', 'css', '__proto__', '__proto__', '__proto__'];
  assert.deepEqual(popularTags(tags, 3), ['__proto__', 'constructor', 'css']);
});

test('counts of ten and more still sort as numbers', () => {
  const tags = [...Array<string>(10).fill('css'), ...Array<string>(9).fill('git')];
  assert.deepEqual(popularTags(tags, 2), ['css', 'git']);
});
