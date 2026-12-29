import { followRun } from '../followRun.ts';
import type { Project, RunResult } from '../project.ts';
import { defaultLimitSeconds, type Run } from '../runProject.ts';
import type { PostgresFiles } from './postgresFiles.ts';

/** What the Worker is sent for each run. PostgreSQL only comes with the first one. */
export interface QueryRequest {
  project: Project;
  postgres?: PostgresFiles;
}

interface QueryRunnerOptions {
  createWorker: () => Worker;
  downloadPostgres: () => Promise<PostgresFiles>;
}

/**
 * Runs queries one at a time, in a Worker that's kept between runs, because starting PostgreSQL
 * takes seconds. Only a Worker that finished its last run is used again.
 */
export function createQueryRunner({ createWorker, downloadPostgres }: QueryRunnerOptions) {
  let idleWorker: Worker | undefined;
  let postgresFiles: Promise<PostgresFiles> | undefined;

  function getPostgres(): Promise<PostgresFiles> {
    postgresFiles ??= downloadPostgres().catch((error: unknown) => {
      postgresFiles = undefined;
      throw error;
    });
    return postgresFiles;
  }

  return (project: Project): Run => {
    const hasPostgres = idleWorker !== undefined;
    const worker = idleWorker ?? createWorker();
    idleWorker = undefined;

    const { result, leave } = followRun(worker, defaultLimitSeconds);
    let isOver = false;
    /** The Worker is gone after this. A run that's already over has nothing to stop. */
    const stop = () => {
      if (isOver) return;
      isOver = true;
      leave();
      worker.terminate();
    };
    worker.addEventListener('error', stop);

    const send = (request: QueryRequest) => worker.postMessage(request);
    const follow = async (): Promise<RunResult> => {
      if (hasPostgres) {
        send({ project });
      } else {
        try {
          send({ project, postgres: await getPostgres() });
        } catch {
          // It was stopped during the download, and then it never settles.
          if (isOver) return result;
          stop();
          return { logs: [], tests: [], outcome: { kind: 'crashed', message: downloadFailed } };
        }
      }
      const finished = await result;
      if (finished.outcome.kind === 'timed-out') stop();
      if (!isOver) {
        isOver = true;
        idleWorker = worker;
      }
      return finished;
    };
    return { result: follow(), stop, ...(!hasPostgres && { waitsFor: 'PostgreSQL to start' }) };
  };
}

const downloadFailed = 'PostgreSQL didn’t download. Check your connection, then try again.';
