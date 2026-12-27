import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Project } from '../project.ts';
import { FakeWorker } from '../../test/FakeWorker.ts';
import { createQueryRunner } from './queryRunner.ts';

const project: Project = { files: { 'query.sql': 'select 1' }, entries: [] };
const postgres = { wasm: new Blob(['w']), data: new Blob(['d']), initdb: new Blob(['i']) };

function setUp(downloadPostgres = vi.fn(() => Promise.resolve(postgres))) {
  const workers: FakeWorker[] = [];
  const startRun = createQueryRunner({
    downloadPostgres,
    createWorker: () => {
      const worker = new FakeWorker();
      workers.push(worker);
      return worker as unknown as Worker;
    },
  });
  /** Starts a run, and waits until its Worker has what it needs. */
  async function start() {
    const run = startRun(project);
    await vi.advanceTimersByTimeAsync(0);
    return run;
  }
  return { workers, downloadPostgres, start };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('running queries', () => {
  it('hands PostgreSQL to the Worker with the first run, and only then', async () => {
    const { workers, downloadPostgres, start } = setUp();
    expect(downloadPostgres).not.toHaveBeenCalled();

    const first = await start();
    expect(workers[0]?.postMessage).toHaveBeenLastCalledWith({ project, postgres });
    expect(first.waitsFor).toBe('PostgreSQL to start');
    workers[0]?.say({ kind: 'finished' });
    await first.result;

    const second = await start();
    expect(second.waitsFor).toBeUndefined();
    expect(workers[0]?.postMessage).toHaveBeenLastCalledWith({ project });
    expect(workers).toHaveLength(1);
  });

  it('replaces the Worker of a query that never ends, without another download', async () => {
    const { workers, downloadPostgres, start } = setUp();
    const endless = await start();
    workers[0]?.say({ kind: 'started' });
    workers[0]?.say({ kind: 'test-started', name: 'loops' });
    await vi.advanceTimersByTimeAsync(5_000);
    expect((await endless.result).outcome).toEqual({
      kind: 'timed-out',
      seconds: 5,
      during: 'loops',
    });
    expect(workers[0]?.terminate).toHaveBeenCalled();

    await start();
    expect(workers[1]?.postMessage).toHaveBeenLastCalledWith({ project, postgres });
    expect(downloadPostgres).toHaveBeenCalledTimes(1);
  });

  it('replaces the Worker when it breaks', async () => {
    const { workers, start } = setUp();
    const broken = await start();
    workers[0]?.dispatchEvent(new Event('error'));
    expect((await broken.result).outcome).toMatchObject({ kind: 'crashed' });
    await start();
    expect(workers).toHaveLength(2);
  });

  it('stops a query that is still running, and keeps the Worker of one that is done', async () => {
    const { workers, start } = setUp();
    const done = await start();
    workers[0]?.say({ kind: 'finished' });
    await done.result;
    done.stop();
    expect(workers[0]?.terminate).not.toHaveBeenCalled();

    const running = await start();
    running.stop();
    expect(workers[0]?.terminate).toHaveBeenCalled();
    await start();
    expect(workers).toHaveLength(2);
  });

  it('says so when the download fails, and tries again the next time', async () => {
    const downloadPostgres = vi.fn(() => Promise.resolve(postgres));
    downloadPostgres.mockRejectedValueOnce(new Error('offline'));
    const { workers, start } = setUp(downloadPostgres);
    expect((await (await start()).result).outcome).toEqual({
      kind: 'crashed',
      message: "PostgreSQL didn't download. Check your connection, then try again.",
    });
    await start();
    expect(workers.at(-1)?.postMessage).toHaveBeenLastCalledWith({ project, postgres });
  });

  it('never settles a run that was stopped before its download failed', async () => {
    let failDownload = () => {};
    const { start } = setUp(
      vi.fn(
        () =>
          new Promise<never>((_, reject) => (failDownload = () => reject(new Error('offline')))),
      ),
    );
    const run = await start();
    const settled = vi.fn();
    void run.result.then(settled);
    run.stop();
    failDownload();
    await vi.advanceTimersByTimeAsync(0);
    expect(settled).not.toHaveBeenCalled();
  });
});
