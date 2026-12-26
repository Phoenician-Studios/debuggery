import { z } from 'zod/mini';

/** When there are more, only the newest are sent. */
export const maxCrashesShown = 100;

/** What `GET /api/admin/totals` answers. Every number in it is a total, and nothing says who. */
export const adminTotalsSchema = z.object({
  accounts: z.object({
    total: z.number(),
    usedIn7Days: z.number(),
    usedIn30Days: z.number(),
    /** By day in UTC, such as 2026-12-24, over the last 30 days. Days without any are left out. */
    signUps: z.array(z.object({ day: z.string(), count: z.number() })),
  }),
  /** Since the counting began, for everything that has been started or solved at least once. */
  plays: z.array(z.object({ item: z.string(), starts: z.number(), solves: z.number() })),
  crashes: z.array(
    z.object({
      day: z.string(),
      /** Where the visitor was. The home page is `/`. */
      page: z.string(),
      version: z.string(),
      place: z.string(),
      name: z.string(),
      message: z.string(),
      count: z.number(),
    }),
  ),
});

export type AdminTotals = z.infer<typeof adminTotalsSchema>;
