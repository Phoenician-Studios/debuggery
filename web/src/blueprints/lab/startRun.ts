import type { Rush } from './session.ts';

export interface RunOrder<Design> {
  design: Design;
  rush: Rush;
}

export interface StartedRun<Report> {
  /** Rejects when the simulation can't start or doesn't finish. Never settles once stopped. */
  report: Promise<Report>;
  stop: () => void;
}

export type StartRun<Design, Report> = (order: RunOrder<Design>) => StartedRun<Report>;

/** Plays a rush in a Worker, because it takes long enough to freeze the page. */
export function runIn<Design, Report>(startWorker: () => Worker): StartRun<Design, Report> {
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
