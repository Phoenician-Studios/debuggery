import type { Design } from './design.ts';
import type { EveningReport } from './report.ts';
import type { Night } from './session.ts';

export interface EveningOrder {
  design: Design;
  night: Night;
}

export interface EveningRun {
  /** Rejects when the simulation can't start or doesn't finish. Never settles once stopped. */
  report: Promise<EveningReport>;
  stop: () => void;
}

export type StartEvening = (order: EveningOrder) => EveningRun;

/** Plays an evening in a Worker, because it takes long enough to freeze the page. */
export const runEvening: StartEvening = (order) => {
  const worker = new Worker(new URL('./eveningWorker.ts', import.meta.url), { type: 'module' });
  const report = new Promise<EveningReport>((resolve, reject) => {
    worker.addEventListener('message', ({ data }: MessageEvent<EveningReport>) => {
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
