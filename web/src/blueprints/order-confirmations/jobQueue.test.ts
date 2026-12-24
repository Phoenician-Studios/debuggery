import { expect, it } from 'vitest';
import { JobQueue, newJob } from './jobQueue.ts';
import { newOrder } from './order.ts';

const job = (id: number) =>
  newJob('confirm', newOrder(id, id, { isScarce: false, isBroken: false }), id);

it('hands out the oldest job first, after the ones put in front', () => {
  const queue = new JobQueue();
  for (const id of [1, 2]) queue.put(job(id));
  queue.putInFront(job(3));
  expect(queue.size).toBe(3);
  expect(queue.oldestSentAt).toBe(3);
  expect([1, 2, 3, 4].map(() => queue.take()?.order.id)).toEqual([3, 1, 2, undefined]);
  expect(queue.oldestSentAt).toBeUndefined();
});

it('skips a job that was finished in the meantime', () => {
  const queue = new JobQueue();
  const finished = job(1);
  queue.put(finished);
  queue.put(job(2));
  finished.isGone = true;
  expect(queue.take()?.order.id).toBe(2);
});

it('keeps the order in a long line', () => {
  const queue = new JobQueue();
  for (let id = 1; id <= 2500; id++) queue.put(job(id));
  for (let id = 1; id <= 1500; id++) queue.take();
  expect(queue.size).toBe(1000);
  expect(queue.take()?.order.id).toBe(1501);
});
