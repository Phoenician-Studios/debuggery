import assert from 'node:assert/strict';
import { test } from 'node:test';
import { busyTimes } from './solution.ts';

test('joins meetings that overlap and keeps the others apart', () => {
  const meetings = [
    { start: 540, end: 615 },
    { start: 600, end: 660 },
    { start: 780, end: 810 },
  ];
  assert.deepEqual(busyTimes(meetings), [
    { start: 540, end: 660 },
    { start: 780, end: 810 },
  ]);
});

test('puts the blocks in order', () => {
  const meetings = [
    { start: 780, end: 810 },
    { start: 540, end: 600 },
  ];
  assert.deepEqual(busyTimes(meetings), [
    { start: 540, end: 600 },
    { start: 780, end: 810 },
  ]);
});
