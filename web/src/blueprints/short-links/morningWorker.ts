import type { RunOrder } from '../lab/startRun.ts';
import type { Design } from './design.ts';
import { bigShow, weekday } from './morning.ts';
import { reportOn } from './report.ts';

/** The Worker's side of the link shortener: one design in, one report out. */
self.addEventListener('message', ({ data }: MessageEvent<RunOrder<Design>>) => {
  self.postMessage(reportOn(data.design, data.rush === 'second' ? bigShow : weekday));
});
