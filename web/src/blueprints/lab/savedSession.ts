import { z } from 'zod/mini';
import type { KeyValueStore } from '../../bug-hunt/progress.ts';
import { highestEstimate } from './estimates.ts';
import { newSession, nothing, type Session } from './session.ts';

/** What it takes to check that a saved session still belongs to a lab as it is today. */
export interface SessionFormat<Design, Estimate, Crowd extends object = never> {
  /** The Blueprint's id. */
  id: string;
  /** Raise this when a design's results change, so nobody sees old numbers next to new ones. */
  modelVersion: number;
  firstDesign: Design;
  design: z.ZodMiniType<Design>;
  estimate: z.ZodMiniType<Estimate>;
  /** Left out when the player can't make up a crowd. */
  ownCrowd?: z.ZodMiniType<Crowd>;
  targetIds: readonly string[];
  weakSpotIds: readonly string[];
}

/** A whole number the player can pick. */
export const within = ({ min, max }: { min: number; max: number }) =>
  z.int().check(z.gte(min), z.lte(max));

export const estimatedNumber = within({ min: 1, max: highestEstimate });

const keyOf = (id: string) => `debuggery.blueprints.${id}`;

function schemaOf<Design, Estimate, Crowd extends object>(
  format: SessionFormat<Design, Estimate, Crowd>,
) {
  const ownCrowd: z.ZodMiniType<Crowd> = format.ownCrowd ?? z.never();
  const guess = z.nullable(z.enum([...format.weakSpotIds, nothing]));
  return z.object({
    modelVersion: z.literal(format.modelVersion),
    design: format.design,
    // Sessions saved before there were crowds of your own don't have one.
    ownCrowd: z._default(z.nullable(ownCrowd), null),
    estimate: z.nullable(format.estimate),
    guess,
    comparedWith: z.nullable(z.int()),
    runs: z.array(
      z.object({
        number: z.int(),
        design: format.design,
        rush: z.union([z.enum(['first', 'second']), z.object({ ownCrowd })]),
        guess,
        result: z.object({
          targets: z.array(
            z.object({ id: z.enum(format.targetIds), isMet: z.boolean(), actual: z.number() }),
          ),
          answeredWithin: z.number(),
        }),
      }),
    ),
  });
}

/** Where the player left off. Unreadable or outdated data counts as nothing saved. */
export function loadSession<Design, Estimate, Crowd extends object = never>(
  store: KeyValueStore,
  format: SessionFormat<Design, Estimate, Crowd>,
): Session<Design, Estimate, Crowd> {
  const fresh = newSession(format.firstDesign);
  try {
    const saved: unknown = JSON.parse(store.getItem(keyOf(format.id)) ?? 'null');
    const parsed = schemaOf(format).safeParse(saved);
    if (!parsed.success) return fresh;
    const { design, ownCrowd, estimate, guess, comparedWith, runs } = parsed.data;
    return { design, ownCrowd, estimate, guess, comparedWith, runs };
  } catch {
    return fresh;
  }
}

/** If storage is full or blocked, the session only lasts for this visit. */
export function saveSession<Design, Estimate, Crowd extends object = never>(
  store: KeyValueStore,
  { id, modelVersion }: SessionFormat<Design, Estimate, Crowd>,
  session: Session<Design, Estimate, Crowd>,
): void {
  try {
    store.setItem(keyOf(id), JSON.stringify({ modelVersion, ...session }));
  } catch {
    // What's on the page is still right.
  }
}
