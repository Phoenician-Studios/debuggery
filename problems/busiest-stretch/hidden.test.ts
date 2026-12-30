import assert from 'node:assert/strict';
import { test } from 'node:test';
import { busiestStretch } from './solution.ts';

test('a stretch can cross from one hour into the next', () => {
  assert.equal(busiestStretch([50, 55, 65, 70], 60), 4);
});

test('a visit exactly at the far edge is left out', () => {
  assert.equal(busiestStretch([10, 70], 60), 1);
  assert.equal(busiestStretch([10, 69], 60), 2);
});

test('visits can come in any order', () => {
  assert.equal(busiestStretch([100, 20, 9, 110, 95], 30), 3);
});

test('two people can arrive in the same minute', () => {
  assert.equal(busiestStretch([30, 30, 30], 1), 3);
});

test('the list you pass in stays as it was', () => {
  const visits = [90, 10, 50];
  busiestStretch(visits, 60);
  assert.deepEqual(visits, [90, 10, 50]);
});

test('handles 20,000 visits in half a second', () => {
  const visits = Array.from({ length: 20_000 }, (_, i) => (i * 7) % 720);
  const start = performance.now();
  assert.equal(busiestStretch(visits, 60), 1_672);
  const took = Math.round(performance.now() - start);
  assert.ok(took < 500, `took ${took} ms`);
});
