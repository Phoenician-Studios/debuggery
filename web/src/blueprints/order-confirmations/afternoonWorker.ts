import type { RunOrder } from '../lab/startRun.ts';
import { sale, weekday } from './afternoon.ts';
import type { Design } from './design.ts';
import { reportOn } from './report.ts';

/** The Worker's side of the plant shop: one design in, one report out. */
self.addEventListener('message', ({ data }: MessageEvent<RunOrder<Design>>) => {
  self.postMessage(reportOn(data.design, data.rush === 'second' ? sale : weekday));
});
