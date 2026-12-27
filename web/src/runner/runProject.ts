import { followRun } from './followRun.ts';
import type { Project, RunResult } from './project.ts';

export const defaultLimitSeconds = 5;

interface RunOptions {
  limitSeconds?: number;
  createWorker?: () => Worker;
}

export interface Run {
  /** Never settles once the run has been stopped. */
  result: Promise<RunResult>;
  stop: () => void;
  /** What has to happen before the code can run, when that takes longer than the run itself. */
  waitsFor?: string;
}

function createRunnerWorker(): Worker {
  return new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
}

/**
 * Runs a project in a Worker of its own, so an endless loop can be cut off without freezing
 * the page.
 */
export function runProject(
  project: Project,
  { limitSeconds = defaultLimitSeconds, createWorker = createRunnerWorker }: RunOptions = {},
): Run {
  const worker = createWorker();
  const { result, leave } = followRun(worker, limitSeconds);
  const stop = () => {
    leave();
    worker.terminate();
  };
  worker.postMessage(project);
  return { result: result.finally(stop), stop };
}
