import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Project } from './project.ts';
import { runProject } from './runProject.ts';

const project: Project = { files: { 'main.ts': '' }, entries: ['main.ts'] };

/** Stands in for the Worker, so a test can decide what it says and when. */
class FakeWorker extends EventTarget {
  postMessage = vi.fn();
  terminate = vi.fn();
  say(data: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data }));
  }
}

function start() {
  const worker = new FakeWorker();
  const run = runProject(project, {
    limitSeconds: 5,
    createWorker: () => worker as unknown as Worker,
  });
  return { worker, ...run };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('runProject', () => {
  it('collects what the Worker reports, then shuts it down', async () => {
    const { worker, result } = start();
    expect(worker.postMessage).toHaveBeenCalledWith(project);
    worker.say({ kind: 'started' });
    worker.say({ kind: 'logged', text: 'hi' });
    worker.say({ kind: 'test-started', name: 'a' });
    worker.say({ kind: 'test-finished', test: { name: 'a', passed: true } });
    worker.say({ kind: 'finished' });
    expect(await result).toEqual({
      logs: ['hi'],
      tests: [{ name: 'a', passed: true }],
      outcome: { kind: 'finished' },
    });
    expect(worker.terminate).toHaveBeenCalled();
  });

  it('cuts off code that never finishes and names the test it was in', async () => {
    const { worker, result } = start();
    // Loading the Worker can take a while on a slow connection. That time isn't counted.
    await vi.advanceTimersByTimeAsync(60_000);
    worker.say({ kind: 'started' });
    worker.say({ kind: 'test-started', name: 'loops' });
    await vi.advanceTimersByTimeAsync(5_000);
    expect((await result).outcome).toEqual({ kind: 'timed-out', seconds: 5, during: 'loops' });
    expect(worker.terminate).toHaveBeenCalled();
  });

  it('ignores messages the running code sends itself', async () => {
    const { worker, result } = start();
    worker.say('hello');
    worker.say({ kind: 'test-finished', test: 'fake' });
    worker.say({ kind: 'finished' });
    expect((await result).tests).toEqual([]);
  });

  it("says so when the Worker can't load", async () => {
    const { worker, result } = start();
    worker.dispatchEvent(new Event('error'));
    expect((await result).outcome).toMatchObject({
      kind: 'crashed',
      message: expect.stringContaining("didn't load"),
    });
  });

  it('shuts the Worker down when stopped', () => {
    const { worker, stop } = start();
    stop();
    expect(worker.terminate).toHaveBeenCalled();
  });
});
