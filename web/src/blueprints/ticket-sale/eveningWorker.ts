import { openingNight, secondNight } from './evening.ts';
import { reportOn } from './report.ts';
import type { EveningOrder } from './runEvening.ts';

/** The Worker's side of `runEvening`: one design in, one report out. */
self.addEventListener('message', ({ data }: MessageEvent<EveningOrder>) => {
  self.postMessage(reportOn(data.design, data.night === 'second' ? secondNight : openingNight));
});
