import { z } from 'zod/mini';
import type { KeyValueStore } from '../../bug-hunt/progress.ts';
import { limits } from './design.ts';
import { highestEstimate } from './estimate.ts';
import { newSession, type Session } from './session.ts';
import { targetIds } from './targets.ts';
import { weakSpotIds } from './weakSpots.ts';

const sessionKey = 'debuggery.blueprints.ticket-sale';

/** Raise this when a design's results change, so nobody sees old numbers next to new ones. */
const modelVersion = 1;

const within = ({ min, max }: { min: number; max: number }) =>
  z.int().check(z.gte(min), z.lte(max));

const designSchema = z.object({
  servers: within(limits.servers),
  database: z.enum(['small', 'medium', 'large']),
  mapAgeSeconds: within(limits.mapAgeSeconds),
  claim: z.enum(['check-then-save', 'save-if-free', 'one-at-a-time']),
  holdMinutes: z.nullable(within(limits.holdMinutes)),
  letInPerMinute: z.nullable(within(limits.letInPerMinute)),
});

const estimatedNumber = within({ min: 1, max: highestEstimate });
const guessSchema = z.nullable(z.enum([...weakSpotIds, 'nothing']));

const savedSchema = z.object({
  modelVersion: z.literal(modelVersion),
  design: designSchema,
  /** Missing from sessions saved before there was one. */
  estimate: z._default(
    z.nullable(z.object({ peak: estimatedNumber, perServer: estimatedNumber })),
    null,
  ),
  guess: guessSchema,
  comparedWith: z.nullable(z.int()),
  runs: z.array(
    z.object({
      number: z.int(),
      design: designSchema,
      night: z.enum(['opening', 'second']),
      guess: guessSchema,
      result: z.object({
        targets: z.array(
          z.object({ id: z.enum(targetIds), isMet: z.boolean(), actual: z.number() }),
        ),
        answeredWithin: z.number(),
      }),
    }),
  ),
});

/** Where the player left off. Unreadable or outdated data counts as nothing saved. */
export function loadSession(store: KeyValueStore): Session {
  try {
    const parsed = savedSchema.safeParse(JSON.parse(store.getItem(sessionKey) ?? 'null'));
    if (!parsed.success) return newSession;
    const { design, estimate, guess, comparedWith, runs } = parsed.data;
    return { design, estimate, guess, comparedWith, runs };
  } catch {
    return newSession;
  }
}

/** If storage is full or blocked, the session only lasts for this visit. */
export function saveSession(store: KeyValueStore, session: Session): void {
  try {
    store.setItem(sessionKey, JSON.stringify({ modelVersion, ...session }));
  } catch {
    // What's on the page is still right.
  }
}
