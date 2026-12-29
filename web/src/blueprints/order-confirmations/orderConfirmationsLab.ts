import { lazy } from 'react';
import { orderConfirmations } from '../../catalog/blueprints.ts';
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
import type { AfternoonReport } from './report.ts';
import { orderConfirmationsFormat } from './sessionFormat.ts';
import { secondsPerSample } from './simulate.ts';
import { SystemDiagram } from './SystemDiagram.tsx';
import { timings } from './timings.ts';
import { designWording, numbers, promises, weakSpots } from './wording.ts';
import { clockTime } from './words.ts';

export interface OrderConfirmationsTypes {
  design: Design;
  estimate: Estimate;
  report: AfternoonReport;
  crowd: never;
}

export const orderConfirmationsLab: Lab<OrderConfirmationsTypes> = {
  summary: orderConfirmations,
  format: orderConfirmationsFormat,
  startRun: runIn(
    () => new Worker(new URL('./afternoonWorker.ts', import.meta.url), { type: 'module' }),
  ),
  rushes: { any: 'afternoon', first: 'normal afternoon', second: 'big sale' },
  promises,
  numbers,
  weakSpots,
  measurements: [
    requestsIn(secondsPerSample),
    responseTime,
    {
      id: 'waiting',
      name: 'Queue',
      title: 'Jobs waiting on the queue',
      value: ({ jobsWaiting }) => jobsWaiting,
      format: count,
    },
    {
      id: 'jobs',
      name: 'Jobs',
      title: `Jobs that workers took in ${secondsPerSample} seconds`,
      value: ({ jobsStarted }) => jobsStarted,
      part: { name: 'failed', value: ({ jobsFailed }) => jobsFailed },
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
