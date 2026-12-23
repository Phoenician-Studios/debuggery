import { z } from 'zod/mini';
import { conceptIdSchema } from '../concepts/concepts.ts';
import { difficultySchema } from '../difficulty/difficulty.ts';
import type { Project } from '../runner/project.ts';
import { filledText, slug } from '../schemas.ts';

/** The settings of a coding problem: problems/<id>/problem.json. */
export const problemSpecSchema = z.object({
  id: slug,
  title: filledText,
  difficulty: difficultySchema,
  concepts: z.array(conceptIdSchema).check(z.minLength(1)),
  /** Shown one at a time, from a nudge to nearly the answer. */
  hints: z.array(filledText).check(z.minLength(1)),
  /** A nudge for each test, by the test's name. Shown when that's the one to look at next. */
  testHints: z.record(filledText, filledText),
  /** Believable wrong solutions in near-misses/<id>.ts that the tests have to catch. */
  nearMisses: z.array(z.object({ id: filledText, why: filledText })).check(z.minLength(1)),
});

export type ProblemSpec = z.infer<typeof problemSpecSchema>;

/** What the Problems page shows about each one. */
export const problemSummarySchema = z.pick(problemSpecSchema, {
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
