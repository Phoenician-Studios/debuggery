import { lazy } from 'react';
import { ticketSale } from '../../catalog/blueprints.ts';
import { count } from '../lab/format.ts';
import type { Lab } from '../lab/lab.ts';
import { requestsIn, responseTime } from '../lab/measurements.ts';
import { runIn } from '../lab/startRun.ts';
import { brief } from './briefing.tsx';
import { CrowdForm } from './CrowdForm.tsx';
import type { Design } from './design.ts';
import { DesignForm } from './DesignForm.tsx';
import type { Estimate } from './estimate.ts';
import { EstimateCheck } from './EstimateCheck.tsx';
import { EstimateForm } from './EstimateForm.tsx';
import { Evidence } from './Evidence.tsx';
import { firstCrowd, type OwnCrowd } from './ownCrowd.ts';
import type { EveningReport } from './report.ts';
import { ticketSaleFormat } from './sessionFormat.ts';
import { secondsPerSample } from './simulate.ts';
import { SystemDiagram } from './SystemDiagram.tsx';
import { seatsToSell, sellWithinMinutes } from './targets.ts';
import { timings } from './timings.ts';
import { crowdWording, designWording, numbers, promises, weakSpots } from './wording.ts';
import { clockTime } from './words.ts';

export interface TicketSaleTypes {
  design: Design;
  estimate: Estimate;
  report: EveningReport;
  crowd: OwnCrowd;
}

export const ticketSaleLab: Lab<TicketSaleTypes> = {
  summary: ticketSale,
  format: ticketSaleFormat,
  startRun: runIn(
    () => new Worker(new URL('./eveningWorker.ts', import.meta.url), { type: 'module' }),
  ),
  rushes: { any: 'evening', first: 'first night', second: 'second night' },
  promises,
  numbers,
  weakSpots,
  measurements: [
    requestsIn(secondsPerSample),
    responseTime,
    {
      id: 'waiting',
      name: 'Waiting',
      title: 'Requests waiting for a server, the database or a lock',
      value: ({ waitingForServers, waitingForDatabase, waitingToClaim }) =>
        waitingForServers + waitingForDatabase + waitingToClaim,
      format: count,
    },
    {
      id: 'seats-sold',
      name: 'Seats sold',
      title: 'Seats sold',
      value: ({ seatsSold }) => seatsSold,
      goal: {
        at: sellWithinMinutes * 60,
        value: seatsToSell,
        about: `${count(seatsToSell)} seats`,
      },
      format: count,
    },
  ],
  patience: timings.patience,
  clockTime,
  describe: designWording,
  ownCrowd: { first: firstCrowd, describe: crowdWording, Form: CrowdForm },
  brief,
  EstimateForm,
  DesignForm,
  EstimateCheck,
  SystemDiagram,
  Evidence,
  Walkthrough: lazy(() => import('./Walkthrough.tsx')),
};
