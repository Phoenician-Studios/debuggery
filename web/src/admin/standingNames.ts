import type { Standing } from '../../../shared/standing.ts';

/** What admin calls each standing, and what it means for the account. */
export const standingNames: Record<Standing, { name: string; meaning: string }> = {
  active: { name: 'Active', meaning: 'It plays and saves like any other account.' },
  'read-only': { name: 'Read-only', meaning: 'It can play, and nothing new is saved to it.' },
  blocked: {
    name: 'Blocked',
    meaning: 'It can’t play or save. It can read, sign out and delete itself.',
  },
};
