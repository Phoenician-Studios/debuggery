import assert from 'node:assert/strict';
import { test } from 'node:test';
import { throttle } from './solution.ts';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test('nothing runs at the end of a quiet pause', async () => {
  const saved: string[] = [];
  const save = throttle((drawing: string) => saved.push(drawing), 20);
  save('line');
  await pause(80);
  assert.deepEqual(saved, ['line']);
});

test('after a quiet pause, a call runs right away again', async () => {
  const saved: string[] = [];
  const save = throttle((drawing: string) => saved.push(drawing), 20);
  save('line');
  await pause(80);
  save('circle');
  assert.deepEqual(saved, ['line', 'circle']);
});

test('the run at the end of a pause starts a new one', async () => {
  const saved: string[] = [];
  const save = throttle((drawing: string) => saved.push(drawing), 80);
  save('line');
  save('circle');
  await pause(110);
  save('house');
  assert.deepEqual(saved, ['line', 'circle'], 'the circle was saved a moment ago');

  await pause(100);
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
