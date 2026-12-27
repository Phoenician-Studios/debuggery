import type { Rush } from './session.ts';

export interface RunOrder<Design, Crowd extends object = never> {
  design: Design;
  rush: Rush<Crowd>;
}

export interface StartedRun<Report> {
  /** Rejects when the simulation can't start or doesn't finish. Never settles once stopped. */
  report: Promise<Report>;
  stop: () => void;
}

export type StartRun<Design, Report, Crowd extends object = never> = (
  order: RunOrder<Design, Crowd>,
) => StartedRun<Report>;

/** Plays a rush in a Worker, because it takes long enough to freeze the page. */
export function runIn<Design, Report, Crowd extends object = never>(
  startWorker: () => Worker,
): StartRun<Design, Report, Crowd> {
  return (order) => {
    const worker = startWorker();
    const report = new Promise<Report>((resolve, reject) => {
      worker.addEventListener('message', ({ data }: MessageEvent<Report>) => {
        worker.terminate();
        resolve(data);
      });
      worker.addEventListener('error', () => {
        worker.terminate();
        reject(new Error('The simulation stopped.'));
      });
      worker.postMessage(order);
    });
    return { report, stop: () => worker.terminate() };
  };
}
