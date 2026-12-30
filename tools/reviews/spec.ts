import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { pointTextShape, reviewTextShape } from '../../web/src/catalog/reviewRecording.ts';

const allUnique = (values: readonly string[]) => new Set(values).size === values.length;

/** A line of the diff, named by the code on it. It has to be there exactly once. */
const lineSpecSchema = z.object({
  file: z.string().min(1),
  code: z.string().min(1),
  /** The code is there more than once, and all of those lines are meant. */
  isRepeated: z.boolean().optional(),
});
export type LineSpec = z.infer<typeof lineSpecSchema>;

/** How CI shows that something is a real problem, or that it isn't one. */
const testNameSchema = z.string().min(1);

const pointSpecSchema = z
  .object({
    ...pointTextShape.shape,
    lines: z.array(lineSpecSchema).min(1),
    anywhereIn: z.string().min(1).optional(),
    /** The name of the Hidden test that fails because of it. */
    failingTest: testNameSchema.optional(),
    /** A folder in without/ with the pull request's files minus the rule nothing tests. */
    untestedRule: z.string().min(1).optional(),
  })
  .refine(
    ({ severity, failingTest, untestedRule }) =>
      severity === 'nit' || (failingTest === undefined) !== (untestedRule === undefined),
    { message: 'Anything more than a nit needs a failingTest or an untestedRule' },
  );

/** The hand-written part of a code review: reviews/<id>/review.json. */
export const reviewSpecSchema = z
  .object({
    ...reviewTextShape.shape,
    language: z.enum(['java', 'typescript']),
    points: z.array(pointSpecSchema),
    decoys: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          lines: z.array(lineSpecSchema).min(1),
          reply: z.string().min(1),
          /** A Hidden test that passes on the pull request and shows that it's right. */
          passingTest: testNameSchema,
        }),
      )
      .min(1),
  })
  .refine(({ points, decoys }) => allUnique([...points, ...decoys].map(({ id }) => id)), {
    message: 'Ids must be unique',
  });

export type ReviewSpec = z.infer<typeof reviewSpecSchema>;

export async function readReviewSpec(reviewDir: string): Promise<ReviewSpec> {
  const raw: unknown = JSON.parse(await readFile(join(reviewDir, 'review.json'), 'utf8'));
  return reviewSpecSchema.parse(raw);
}
