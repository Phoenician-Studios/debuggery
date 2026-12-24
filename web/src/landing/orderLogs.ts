import type { LogLine } from '../incidents/recording.ts';

export const incidentId = 'charged-twice';
export const orderId = 'F-2046';

/**
 * What the logs of an Incident say about one order. This is a copy, because the recording is too
 * large for the home page. A test compares the two.
 */
export const orderLogs: readonly LogLine[] = [
  {
    at: '2026-11-12T18:37:31.000Z',
    level: 'info',
    message: 'order placed',
    fields: { order: 'F-2046', customer: 'Priya' },
  },
  {
    at: '2026-11-12T18:37:31.000Z',
    level: 'info',
    message: 'charging card',
    fields: { order: 'F-2046', attempt: 1 },
  },
  {
    at: '2026-11-12T18:37:33.000Z',
    level: 'warn',
    message: 'no answer from payment provider',
    fields: { order: 'F-2046', attempt: 1 },
  },
  {
    at: '2026-11-12T18:37:33.500Z',
    level: 'info',
    message: 'charging card',
    fields: { order: 'F-2046', attempt: 2 },
  },
  {
    at: '2026-11-12T18:37:33.640Z',
    level: 'info',
    message: 'order paid by notice',
    fields: { order: 'F-2046', charge: 'ch_706' },
  },
  {
    at: '2026-11-12T18:37:34.290Z',
    level: 'info',
    message: 'order already paid, notice ignored',
    fields: { order: 'F-2046', charge: 'ch_707' },
  },
  {
    at: '2026-11-12T18:37:34.290Z',
    level: 'info',
    message: 'order paid',
    fields: { order: 'F-2046', charge: 'ch_707' },
  },
  {
    at: '2026-11-12T18:37:34.290Z',
    level: 'info',
    message: 'receipt sent',
    fields: { order: 'F-2046' },
  },
];
