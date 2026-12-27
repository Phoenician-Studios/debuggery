import { vi } from 'vitest';

/** Stands in for a Worker, so a test can decide what it says and when. */
export class FakeWorker extends EventTarget {
  postMessage = vi.fn();
  terminate = vi.fn();
  say(data: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data }));
  }
}
