import type { ProblemSpec } from '../catalog/problemSpec.ts';
import type { Project } from '../runner/project.ts';
import { queryPath, tablesPath } from '../runner/sql/paths.ts';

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
