import assert from 'node:assert/strict';
import { test } from 'node:test';
import { busyTimes } from './solution.ts';

test('an empty calendar has no busy times', () => {
  assert.deepEqual(busyTimes([]), []);
});

test('meetings that touch become one block', () => {
  const meetings = [
    { start: 540, end: 600 },
    { start: 600, end: 660 },
  ];
  assert.deepEqual(busyTimes(meetings), [{ start: 540, end: 660 }]);
});

test("a short meeting inside a long one doesn't shorten the block", () => {
  const meetings = [
    { start: 540, end: 720 },
    { start: 560, end: 590 },
    { start: 700, end: 730 },
  ];
  assert.deepEqual(busyTimes(meetings), [{ start: 540, end: 730 }]);
});

test('early and late times sort as numbers', () => {
  const meetings = [
    { start: 1000, end: 1030 },
    { start: 60, end: 90 },
  ];
  assert.deepEqual(busyTimes(meetings), [
    { start: 60, end: 90 },
    { start: 1000, end: 1030 },
  ]);
});

test('the meetings passed in are left as they were', () => {
  const meetings = [
    { start: 600, end: 660 },
    { start: 540, end: 615 },
  ];
  busyTimes(meetings);
  assert.deepEqual(meetings, [
    { start: 600, end: 660 },
    { start: 540, end: 615 },
  ]);
});
