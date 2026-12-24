import assert from 'node:assert/strict';
import { test } from 'node:test';
import { throttle } from './solution.ts';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Waits for something to happen, however long a busy machine takes over it. */
async function until(hasHappened: () => boolean) {
  for (let waited = 0; !hasHappened() && waited < 1000; waited += 5) await pause(5);
}

/** Two pauses, because a busy machine can cut one short but not the one after it. */
async function quietPause() {
  await pause(50);
  await pause(50);
}

test('nothing runs at the end of a quiet pause', async () => {
  const saved: string[] = [];
  const save = throttle((drawing: string) => saved.push(drawing), 20);
  save('line');
  await quietPause();
  assert.deepEqual(saved, ['line']);
});

test('after a quiet pause, a call runs right away again', async () => {
  const saved: string[] = [];
  const save = throttle((drawing: string) => saved.push(drawing), 20);
  save('line');
  await quietPause();
  save('circle');
  assert.deepEqual(saved, ['line', 'circle']);
});

test('the run at the end of a pause starts a new one', async () => {
  const saved: string[] = [];
  const save = throttle((drawing: string) => saved.push(drawing), 200);
  save('line');
  save('circle');
  await until(() => saved.length === 2);
  save('house');
  assert.deepEqual(saved, ['line', 'circle'], 'the circle was saved a moment ago');

  await until(() => saved.length === 3);
  await pause(250); // Long enough for another save to show up.
  assert.deepEqual(saved, ['line', 'circle', 'house']);
});

test("steady calls don't push the save back", async () => {
  const saved: number[] = [];
  const save = throttle((stroke: number) => saved.push(stroke), 40);
  for (let stroke = 0; stroke < 8; stroke += 1) {
    save(stroke);
    await pause(20);
  }
  assert.ok(saved.length >= 3, `saved ${saved.length} times while drawing`);
});
