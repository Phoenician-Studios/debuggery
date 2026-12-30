import { z } from 'zod/mini';
import { conceptIdSchema } from '../concepts/concepts.ts';
import { difficultySchema } from '../difficulty/difficulty.ts';
import { patternSchema } from '../patterns/pattern.ts';
import { filledText, slug } from '../schemas.ts';

/** The settings of a coding problem: problems/<id>/problem.json. */
export const problemSpecSchema = z.object({
  id: slug,
  title: filledText,
  /** What the player writes. */
  language: z._default(z.enum(['typescript', 'sql']), 'typescript'),
  difficulty: difficultySchema,
  concepts: z.array(conceptIdSchema).check(z.minLength(1)),
  /** What people call the idea. Shown with the solution, or once the player solved it. */
  pattern: z.optional(patternSchema),
  /** Other names the search in Learn finds it by. */
  terms: z.optional(z.array(filledText)),
  /** Why there's no solution in Java and Python, to follow "because". */
  typeScriptOnly: z.optional(filledText),
  /** Shown one at a time, from a nudge to nearly the answer. */
  hints: z.array(filledText).check(z.minLength(1)),
  /** A nudge for each test, by the test's name. Shown when that's the one to look at next. */
  testHints: z.record(filledText, filledText),
  /** Believable wrong solutions, each a file in near-misses/, that the tests have to catch. */
  nearMisses: z.array(z.object({ id: filledText, why: filledText })).check(z.minLength(1)),
});

export type ProblemSpec = z.infer<typeof problemSpecSchema>;

/** What the Problems page shows about each one. */
export const problemSummarySchema = z.pick(problemSpecSchema, {
  id: true,
  title: true,
  language: true,
  difficulty: true,
  concepts: true,
});

export type ProblemSummary = z.infer<typeof problemSummarySchema>;

/** What the search in Learn finds a Problem by, and never shows, because it gives the idea away. */
export const problemTermsSchema = z.object({
  id: slug,
  pattern: z.optional(z.pick(patternSchema, { name: true })),
  terms: z.optional(z.array(filledText)),
});

export type ProblemTerms = z.infer<typeof problemTermsSchema>;
