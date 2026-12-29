import { z } from 'zod/mini';

/**
 * The subjects lessons are grouped by, in the order they're listed. Every page reads addresses, so
 * every page downloads these. What each track says about itself is in tracks.ts.
 */
export const trackIds = [
  'javascript',
  'browser',
  'debugging',
  'math',
  'system-design',
  'software-architecture',
  'ai-engineering',
  'java',
  'python',
  'spring',
  'react',
  'angular',
  'databases',
] as const;

export type TrackId = (typeof trackIds)[number];

export const trackIdSchema = z.enum(trackIds);
