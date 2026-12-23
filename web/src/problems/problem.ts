import { z } from 'zod';
import { conceptIdSchema } from '../concepts/concepts.ts';
import { difficultySchema } from '../difficulty/difficulty.ts';
import type { Project } from '../runner/project.ts';

/** The settings of a coding problem: problems/<id>/problem.json. */
export const problemSpecSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  difficulty: difficultySchema,
  concepts: z.array(conceptIdSchema).min(1),
  /** Shown one at a time, from a nudge to nearly the answer. */
  hints: z.array(z.string().min(1)).min(1),
  /** A nudge for each test, by the test's name. Shown when that's the one to look at next. */
  testHints: z.record(z.string().min(1), z.string().min(1)),
  /** Believable wrong solutions in near-misses/<id>.ts that the tests have to catch. */
  nearMisses: z.array(z.object({ id: z.string().min(1), why: z.string().min(1) })).min(1),
});

export type ProblemSpec = z.infer<typeof problemSpecSchema>;

/** What the Problems page shows about each one. */
export const problemSummarySchema = problemSpecSchema.pick({
  id: true,
  title: true,
  difficulty: true,
  concepts: true,
});

export type ProblemSummary = z.infer<typeof problemSummarySchema>;

export interface Problem extends ProblemSpec {
  /** Markdown. */
  brief: string;
  /** Markdown, shown with the reference solution. */
  approach: string;
  starter: string;
  solution: string;
  visibleTest: string;
  hiddenTest: string;
}

export const solutionPath = 'solution.ts';
export const visibleTestPath = 'visible.test.ts';
export const hiddenTestPath = 'hidden.test.ts';

/** The player's code with both sets of tests, ready to run. */
export function projectFor(
  { visibleTest, hiddenTest }: Pick<Problem, 'visibleTest' | 'hiddenTest'>,
  code: string,
): Project {
  return {
    files: { [solutionPath]: code, [visibleTestPath]: visibleTest, [hiddenTestPath]: hiddenTest },
    entries: [visibleTestPath, hiddenTestPath],
  };
}
