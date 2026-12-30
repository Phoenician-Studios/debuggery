import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planOrder, type Task } from './solution.ts';

/** Checks that every task is there once, after everything it waits for. */
function assertWorks(tasks: readonly Task[]) {
  const order = planOrder(tasks);
  assert.deepEqual(order.toSorted(), tasks.map(({ name }) => name).toSorted());
  for (const { name, after } of tasks) {
    for (const earlier of after) {
      assert.ok(order.indexOf(earlier) < order.indexOf(name), `${earlier} comes before ${name}`);
    }
  }
}

test('no tasks gives an empty plan', () => {
  assert.deepEqual(planOrder([]), []);
});

test('two tasks can wait for the same one', () => {
  assertWorks([
    { name: 'hand over keys', after: ['clean', 'load van'] },
    { name: 'clean', after: ['pack boxes'] },
    { name: 'load van', after: ['pack boxes'] },
    { name: 'pack boxes', after: [] },
  ]);
});

test('a task that waits for one thing can still come last', () => {
  assertWorks([
    { name: 'drive', after: ['load van'] },
    { name: 'load van', after: ['pack boxes', 'rent van'] },
    { name: 'pack boxes', after: [] },
    { name: 'rent van', after: [] },
  ]);
});

test('finds a circle that starts further along', () => {
  const tasks = [
    { name: 'drive', after: ['clean'] },
    { name: 'clean', after: ['paint'] },
    { name: 'paint', after: ['move sofa'] },
    { name: 'move sofa', after: ['clean'] },
  ];
  assert.throws(() => planOrder(tasks));
});

test('names a task that is waited for and not on the list', () => {
  assert.throws(() => planOrder([{ name: 'load van', after: ['rent van'] }]), /rent van/);
});

test('handles a chain of 1,000 tasks', () => {
  const tasks = Array.from({ length: 1_000 }, (_, i) => ({
    name: `task ${i}`,
    after: i < 999 ? [`task ${i + 1}`] : [],
  }));
  assert.deepEqual(planOrder(tasks), tasks.map(({ name }) => name).reverse());
});
