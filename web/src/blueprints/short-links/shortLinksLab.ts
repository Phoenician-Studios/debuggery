import { lazy } from 'react';
import { shortLinks } from '../../catalog/blueprints.ts';
import { count } from '../lab/format.ts';
import type { Lab } from '../lab/lab.ts';
import { requestsIn, responseTime } from '../lab/measurements.ts';
import { runIn } from '../lab/startRun.ts';
import { brief } from './briefing.tsx';
import type { Design } from './design.ts';
import { DesignForm } from './DesignForm.tsx';
import type { Estimate } from './estimate.ts';
import { EstimateCheck } from './EstimateCheck.tsx';
import { EstimateForm } from './EstimateForm.tsx';
import { Evidence } from './Evidence.tsx';
import type { MorningReport } from './report.ts';
import { shortLinksFormat } from './sessionFormat.ts';
import { secondsPerSample } from './simulate.ts';
import { SystemDiagram } from './SystemDiagram.tsx';
import { timings } from './timings.ts';
import { designWording, numbers, promises, weakSpots } from './wording.ts';
import { clockTime } from './words.ts';

export interface ShortLinksTypes {
  design: Design;
  estimate: Estimate;
  report: MorningReport;
  crowd: never;
}

export const shortLinksLab: Lab<ShortLinksTypes> = {
  summary: shortLinks,
  format: shortLinksFormat,
  startRun: runIn(
    () => new Worker(new URL('./morningWorker.ts', import.meta.url), { type: 'module' }),
  ),
  rushes: { any: 'morning', first: 'normal morning', second: 'big show' },
  promises,
  numbers,
  weakSpots,
  measurements: [
    requestsIn(secondsPerSample),
    responseTime,
    {
      id: 'reads',
      name: 'Database',
      title: `Database reads in ${secondsPerSample} seconds`,
      value: ({ databaseReads }) => databaseReads,
      part: { name: 'of a link being read already', value: ({ repeatedReads }) => repeatedReads },
      format: count,
    },
    {
      id: 'waiting',
      name: 'Waiting',
      title: 'Requests waiting for a server or the database',
      value: ({ waitingForServers, waitingForDatabase }) => waitingForServers + waitingForDatabase,
      format: count,
    },
  ],
  patience: timings.patience,
  clockTime,
  describe: designWording,
  brief,
  EstimateForm,
  DesignForm,
  EstimateCheck,
  SystemDiagram,
  Evidence,
  Walkthrough: lazy(() => import('./Walkthrough.tsx')),
};
