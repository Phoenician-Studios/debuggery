import { runEventSchema, type Outcome, type Project, type RunResult } from './project.ts';
import { createRunTranscript } from './runTranscript.ts';

const defaultLimitSeconds = 5;

interface RunOptions {
  limitSeconds?: number;
  createWorker?: () => Worker;
}

export interface Run {
  /** Never settles once the run has been stopped. */
  result: Promise<RunResult>;
  stop: () => void;
}

function createRunnerWorker(): Worker {
  return new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
}

/**
 * Runs a project in a Worker of its own, so an endless loop can be cut off without freezing
 * the page. The clock starts when the code does, which leaves out the time to load the Worker.
 */
export function runProject(
  project: Project,
  { limitSeconds = defaultLimitSeconds, createWorker = createRunnerWorker }: RunOptions = {},
): Run {
  const worker = createWorker();
  const transcript = createRunTranscript();
  let clock: ReturnType<typeof setTimeout> | undefined;

  const stop = () => {
    clearTimeout(clock);
    worker.terminate();
  };

  const result = new Promise<RunResult>((resolve) => {
    const settle = (outcome: Outcome) => {
      stop();
      resolve(transcript.endWith(outcome));
    };

    worker.addEventListener('message', ({ data }: MessageEvent<unknown>) => {
      // The code being run shares the Worker and can post messages of its own.
      const { success, data: event } = runEventSchema.safeParse(data);
      if (!success) return;
      transcript.add(event);
      if (event.kind === 'crashed' || event.kind === 'finished') settle(event);
      if (event.kind === 'started') {
        clock = setTimeout(
          () =>
            settle({
              kind: 'timed-out',
              seconds: limitSeconds,
              during: transcript.currentTest(),
            }),
          limitSeconds * 1000,
        );
      }
    });
    worker.addEventListener('error', () =>
      settle({
        kind: 'crashed',
        message: "The code runner didn't load. Check your connection, then try again.",
      }),
    );
    worker.postMessage(project);
  });

  return { result, stop };
}
