import { runEventSchema, type Outcome, type RunResult } from './project.ts';
import { createRunTranscript } from './runTranscript.ts';

/**
 * Collects what a Worker reports about one run, until it ends or takes too long. The clock starts
 * when the code does, which leaves out the time to load the Worker.
 */
export function followRun(worker: Worker, limitSeconds: number) {
  const transcript = createRunTranscript();
  const listening = new AbortController();
  const { signal } = listening;
  let clock: ReturnType<typeof setTimeout> | undefined;

  /** The result never settles after this. */
  const leave = () => {
    clearTimeout(clock);
    listening.abort();
  };

  const result = new Promise<RunResult>((resolve) => {
    const settle = (outcome: Outcome) => {
      leave();
      resolve(transcript.endWith(outcome));
    };

    worker.addEventListener(
      'message',
      ({ data }: MessageEvent<unknown>) => {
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
      },
      { signal },
    );
    worker.addEventListener(
      'error',
      () =>
        settle({
          kind: 'crashed',
          message: "The code runner didn't load. Check your connection, then try again.",
        }),
      { signal },
    );
  });

  return { result, leave };
}
