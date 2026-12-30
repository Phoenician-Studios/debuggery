import { z } from 'zod/mini';
import { orderConfirmations } from '../../catalog/blueprints.ts';
import { estimatedNumber, within, type SessionFormat } from '../lab/savedSession.ts';
import { firstDesign, limits, type Design } from './design.ts';
import type { Estimate } from './estimate.ts';
import { targetIds } from './targets.ts';
import { weakSpotIds } from './weakSpots.ts';

export const orderConfirmationsFormat: SessionFormat<Design, Estimate> = {
  id: orderConfirmations.id,
  modelVersion: 1,
  firstDesign,
  design: z.object({
    beforeAnswer: z.enum(['everything', 'order-and-stock', 'order-only']),
    handover: z.enum(['send-first', 'save-first', 'outbox', 'sweep']),
    workers: within(limits.workers),
    acknowledge: z.enum(['before', 'after']),
    onFailure: z.enum(['drop', 'at-once', 'set-aside']),
    onRepeat: z.enum(['nothing', 'check', 'key']),
  }),
  estimate: z.object({
    orders: estimatedNumber,
    places: estimatedNumber,
    workers: estimatedNumber,
  }),
  targetIds,
  weakSpotIds,
};
