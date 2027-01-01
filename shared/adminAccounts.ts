import { z } from 'zod/mini';
import { playEvents } from './plays.ts';
import { providers } from './signIn.ts';
import { standingSchema } from './standing.ts';

/** When there are more accounts, the rest are left out. */
export const maxAccountsShown = 200;

/**
 * The error codes that say something about whoever sent the request. Our own pages stay below the
 * limits, and only send what the API understands.
 */
const refusalReasonSchema = z.enum(['too-many', 'too-large', 'invalid-body', 'unknown-id']);

export type RefusalReason = z.infer<typeof refusalReasonSchema>;

/** The reason to keep for a refused request, or null for a code that says nothing about anyone. */
export const refusalReason = (code: string | undefined): RefusalReason | null =>
  refusalReasonSchema.safeParse(code).data ?? null;

const accountSchema = z.object({
  /** The player's id in our database, which for Google isn't the one Google gave. */
  id: z.number(),
  /** From GitHub or Google. The name they chose here is theirs alone to see. ADR 0054 */
  username: z.string(),
  provider: z.enum(providers),
  signedUpAt: z.string(),
  lastPlayedAt: z.string(),
  standing: standingSchema,
  /** How many things they've started and solved in the last 90 days. */
  started: z.number(),
  solved: z.number(),
  /** How many of their requests were refused in the last 7 days. */
  refused: z.number(),
});

export type AdminAccount = z.infer<typeof accountSchema>;

/** What `GET /api/admin/accounts` answers. */
export const accountListSchema = z.object({
  accounts: z.array(accountSchema),
});

/** What `GET /api/admin/account?id=…` answers, with the newest first. */
export const accountDetailsSchema = z.object({
  account: accountSchema,
  /** When an admin last changed its standing. Null while nobody has. */
  standingChange: z.nullable(
    z.object({
      at: z.string(),
      /** The admin's username, or null once their account is gone. */
      by: z.nullable(z.string()),
    }),
  ),
  activity: z.array(z.object({ item: z.string(), event: z.enum(playEvents), at: z.string() })),
  /** By day in UTC. */
  refusals: z.array(z.object({ day: z.string(), reason: refusalReasonSchema, count: z.number() })),
});

export type AccountDetails = z.infer<typeof accountDetailsSchema>;
