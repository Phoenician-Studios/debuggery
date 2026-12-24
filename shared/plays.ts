import { z } from 'zod/mini';

export const playEvents = ['start', 'solve'] as const;

export type PlayEvent = (typeof playEvents)[number];

/** What a browser sends to `POST /api/plays` the first time it starts or solves something. */
export const playSchema = z.object({
  /** The id of a Level, an Incident, a Code review, a Problem or a Blueprint. No two of them share one. */
  item: z.string(),
  event: z.enum(playEvents),
});

export type Play = z.infer<typeof playSchema>;

/** The part of `progress-catalog.json` that says what can be played. */
export const playCatalogSchema = z.object({
  /** Incidents and Code reviews are among these. */
  levels: z.array(z.string()),
  problems: z.array(z.string()),
  blueprints: z.array(z.string()),
});

export type PlayCatalog = z.infer<typeof playCatalogSchema>;

export function isPlayable(item: string, catalog: PlayCatalog): boolean {
  return [catalog.levels, catalog.problems, catalog.blueprints].some((ids) => ids.includes(item));
}
