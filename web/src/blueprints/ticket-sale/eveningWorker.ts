import type { RunOrder } from '../lab/startRun.ts';
import type { Design } from './design.ts';
import { eveningOf, type OwnCrowd } from './ownCrowd.ts';
import { reportOn } from './report.ts';

/** The Worker's side of the ticket sale: one design in, one report out. */
self.addEventListener('message', ({ data }: MessageEvent<RunOrder<Design, OwnCrowd>>) => {
  self.postMessage(reportOn(data.design, eveningOf(data.rush)));
});
