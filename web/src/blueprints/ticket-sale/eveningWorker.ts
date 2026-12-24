import type { RunOrder } from '../lab/startRun.ts';
import type { Design } from './design.ts';
import { openingNight, secondNight } from './evening.ts';
import { reportOn } from './report.ts';

/** The Worker's side of the ticket sale: one design in, one report out. */
self.addEventListener('message', ({ data }: MessageEvent<RunOrder<Design>>) => {
  self.postMessage(reportOn(data.design, data.rush === 'second' ? secondNight : openingNight));
});
