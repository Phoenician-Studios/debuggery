import assert from 'node:assert/strict';
import { test } from 'node:test';
import { throttle } from './solution.ts';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Waits for something to happen, however long a busy machine takes over it. */
async function until(hasHappened: () => boolean) {
  for (let waited = 0; !hasHappened() && waited < 1000; waited += 5) await pause(5);
}

test('the first call runs right away', () => {
  const saved: string[] = [];
  const save = throttle((drawing: string) => saved.push(drawing), 20);
  save('line');
  assert.deepEqual(saved, ['line']);
});

test('of the calls during a pause, only the last one runs', async () => {
  const saved: string[] = [];
  const save = throttle((drawing: string) => saved.push(drawing), 40);
  save('line');
  save('circle');
  save('house');
  assert.deepEqual(saved, ['line'], 'the others have to wait');

  await until(() => saved.length > 1);
  await pause(100); // Long enough for another save to show up.
  assert.deepEqual(saved, ['line', 'house']);
});
