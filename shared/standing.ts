import { z } from 'zod/mini';

/**
 * What an account may do. A read-only one can play, and nothing new is saved to it. A blocked one
 * can only sign out and delete itself.
 */
export const standings = ['active', 'read-only', 'blocked'] as const;

export const standingSchema = z.enum(standings);

export type Standing = z.infer<typeof standingSchema>;

/** What an admin sends to `POST /api/admin/account/standing`. */
export const standingChangeSchema = z.object({
  /** The player's id. */
  id: z.int(),
  standing: standingSchema,
});

export type StandingChange = z.infer<typeof standingChangeSchema>;
