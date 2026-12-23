import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planOrder } from './solution.ts';

test('puts each task after the one it waits for', () => {
  const order = planOrder([
    { name: 'load van', after: ['pack boxes'] },
    { name: 'pack boxes', after: ['buy tape'] },
    { name: 'buy tape', after: [] },
  ]);
  assert.deepEqual(order, ['buy tape', 'pack boxes', 'load van']);
});

test('refuses two tasks that wait for each other', () => {
  const tasks = [
    { name: 'clean', after: ['paint'] },
    { name: 'paint', after: ['clean'] },
  ];
  assert.throws(() => planOrder(tasks));
});
