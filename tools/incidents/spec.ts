import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { acceptedLineSchema, leadSpecSchema } from '../leads.ts';
import { incidentTextShape } from '../../web/src/catalog/incidentRecording.ts';

const allUnique = (values: readonly string[]) => new Set(values).size === values.length;

/** The hand-written part of an incident: incidents/<id>/incident.json. */
export const incidentSpecSchema = z
  .object({
    ...incidentTextShape.shape,
    language: z.enum(['java', 'javascript', 'typescript']),
    /** Project files shown to the player, relative to the project folder. */
    show: z.array(z.string().min(1)).min(1),
    /** A sentence about each table the scenario records, by its name. */
    tables: z.record(z.string(), z.string().min(1)),
    /** The same for each query plan it records. */
    plans: z.optional(z.record(z.string(), z.string().min(1))),
    leads: z.array(leadSpecSchema),
    /** Code on lines near the faulty one that are part of the same mistake. */
    acceptedLines: z.array(acceptedLineSchema).optional(),
    /** What each deploy replaced is in deploys/<id>/before/. */
    deploys: z.array(
      z.object({
        id: z.string().regex(/^[a-z0-9-]+$/),
        title: z.string().min(1),
        author: z.string().min(1),
        at: z.iso.datetime(),
      }),
    ),
  })
  .refine(({ fixes }) => fixes.filter(({ correct }) => correct).length === 1, {
    message: 'Exactly one Fix option must be correct',
  })
  .refine(({ preventions }) => preventions.filter(({ worth }) => worth === 'best').length === 1, {
    message: 'Exactly one prevention must be the best',
  })
  .refine(
    ({ fixes, preventions, deploys }) =>
      [fixes, preventions, deploys].every((list) => allUnique(list.map(({ id }) => id))),
    { message: 'Fix, prevention and deploy ids must be unique' },
  );

export type IncidentSpec = z.infer<typeof incidentSpecSchema>;

export async function readIncidentSpec(incidentDir: string): Promise<IncidentSpec> {
  const raw: unknown = JSON.parse(await readFile(join(incidentDir, 'incident.json'), 'utf8'));
  return incidentSpecSchema.parse(raw);
}
