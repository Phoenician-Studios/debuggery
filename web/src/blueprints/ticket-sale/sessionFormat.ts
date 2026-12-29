import { z } from 'zod/mini';
import { ticketSale } from '../../catalog/blueprints.ts';
import { estimatedNumber, within, type SessionFormat } from '../lab/savedSession.ts';
import { firstDesign, limits, type Design } from './design.ts';
import type { Estimate } from './estimate.ts';
import { crowdLimits, type OwnCrowd } from './ownCrowd.ts';
import { targetIds } from './targets.ts';
import { weakSpotIds } from './weakSpots.ts';

export const ticketSaleFormat: SessionFormat<Design, Estimate, OwnCrowd> = {
  id: ticketSale.id,
  modelVersion: 2,
  firstDesign,
  design: z.object({
    servers: within(limits.servers),
    database: z.enum(['small', 'medium', 'large']),
    mapAgeSeconds: within(limits.mapAgeSeconds),
    claim: z.enum(['check-then-save', 'save-if-free', 'one-at-a-time']),
    holdMinutes: z.nullable(within(limits.holdMinutes)),
    letInPerMinute: z.nullable(within(limits.letInPerMinute)),
  }),
  estimate: z.object({ peak: estimatedNumber, perServer: estimatedNumber }),
  ownCrowd: z.object({
    people: within(crowdLimits.people),
    halfWithinSeconds: within(crowdLimits.halfWithinSeconds),
    serverStopsAtMinute: z.nullable(within(crowdLimits.serverStopsAtMinute)),
  }),
  targetIds,
  weakSpotIds,
};
