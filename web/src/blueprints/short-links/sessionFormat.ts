import { z } from 'zod/mini';
import { shortLinks } from '../../catalog/blueprints.ts';
import { estimatedNumber, within, type SessionFormat } from '../lab/savedSession.ts';
import { firstDesign, limits, type Design } from './design.ts';
import type { Estimate } from './estimate.ts';
import { targetIds } from './targets.ts';
import { weakSpotIds } from './weakSpots.ts';

export const shortLinksFormat: SessionFormat<Design, Estimate> = {
  id: shortLinks.id,
  modelVersion: 1,
  firstDesign,
  design: z.object({
    servers: within(limits.servers),
    cachedLinks: within(limits.cachedLinks),
    keepSeconds: within(limits.keepSeconds),
    onMiss: z.enum(['everyone-asks', 'one-asks']),
    codeLength: within(limits.codeLength),
    codes: z.enum(['save-anyway', 'save-if-free', 'count-up']),
  }),
  estimate: z.object({ clicks: estimatedNumber, reads: estimatedNumber, taken: estimatedNumber }),
  targetIds,
  weakSpotIds,
};
