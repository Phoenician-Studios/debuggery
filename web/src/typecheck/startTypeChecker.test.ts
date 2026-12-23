import { expect, it, vi } from 'vitest';
import { startTypeChecker } from './startTypeChecker.ts';

const error = { from: 0, to: 1, line: 1, message: 'No' };

/** Stands in for the Worker, so a test can decide what it answers and when. */
class FakeWorker extends EventTarget {
  postMessage = vi.fn();
  terminate = vi.fn();
  answer(data: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data }));
  }
}

function start() {
  const worker = new FakeWorker();
  return { worker, ...startTypeChecker(() => worker as unknown as Worker) };
}

it('matches each answer to its question', async () => {
  const { worker, check } = start();
  const first = check('a');
  const second = check('b');
  expect(worker.postMessage.mock.calls).toEqual([[{ id: 1, code: 'a' }], [{ id: 2, code: 'b' }]]);
  worker.answer({ id: 2, errors: [] });
  worker.answer({ id: 1, errors: [error] });
  expect(await first).toEqual([error]);
  expect(await second).toEqual([]);
});

it("rejects what's waiting, and anything later, when the Worker can't load", async () => {
  const { worker, check } = start();
  const waiting = check('a');
  worker.dispatchEvent(new Event('error'));
  await expect(waiting).rejects.toThrow("isn't available");
  await expect(check('b')).rejects.toThrow("isn't available");
});

it('ends the Worker when stopped', () => {
  const { worker, stop } = start();
  stop();
  expect(worker.terminate).toHaveBeenCalled();
});
