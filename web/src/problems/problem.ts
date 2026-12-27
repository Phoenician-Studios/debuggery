import { z } from 'zod/mini';
import { conceptIdSchema } from '../concepts/concepts.ts';
import { difficultySchema } from '../difficulty/difficulty.ts';
import { patternSchema } from '../patterns/pattern.ts';
import type { Project } from '../runner/project.ts';
import { queryPath, tablesPath } from '../runner/sql/paths.ts';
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

export interface Problem extends ProblemSpec {
  /** Markdown. */
  brief: string;
  /** Markdown, shown with the reference solution. */
  approach: string;
  starter: string;
  solution: string;
  /** Markdown about the solution, for what's only true in TypeScript. */
  typeScriptNotes?: string;
  visibleTest: string;
  hiddenTest: string;
  /** The `create table` statements that a query is about. */
  tables?: string;
}

export const solutionPath = 'solution.ts';
export const visibleTestPath = 'visible.test.ts';
export const hiddenTestPath = 'hidden.test.ts';

/** The player's code with both sets of tests, ready to run. */
export function projectFor(
  problem: Pick<Problem, 'language' | 'tables' | 'visibleTest' | 'hiddenTest'>,
  code: string,
): Project {
  const { visibleTest, hiddenTest } = problem;
  if (problem.language === 'sql') {
    const entries = ['visible.test.sql', 'hidden.test.sql'] as const;
    return {
      files: {
        [tablesPath]: problem.tables ?? '',
        [queryPath]: code,
        [entries[0]]: visibleTest,
        [entries[1]]: hiddenTest,
      },
      entries,
    };
  }
  return {
    files: { [solutionPath]: code, [visibleTestPath]: visibleTest, [hiddenTestPath]: hiddenTest },
    entries: [visibleTestPath, hiddenTestPath],
  };
}
