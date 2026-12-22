import type { LevelSpec } from './spec.ts';

export interface RunOutcomes {
  /** Whether the Visible tests passed on the buggy code. They must fail. */
  buggyPassed: boolean;
  /** Whether Visible and Hidden tests passed with each Fix option applied, by fix id. */
  fixPassed: Record<string, boolean>;
}

/** Returns what is wrong with a Level's runs, or an empty list when the Level is sound. */
export function judgeRuns(spec: LevelSpec, outcomes: RunOutcomes): string[] {
  const problems: string[] = [];
  if (outcomes.buggyPassed) {
    problems.push(
      `${spec.id}: the bug doesn't reproduce. The Visible tests pass on the buggy code.`,
    );
  }
  for (const fix of spec.fixes) {
    const passed = outcomes.fixPassed[fix.id];
    if (passed === undefined) {
      problems.push(`${spec.id}: Fix option "${fix.id}" was never run.`);
    } else if (fix.correct && !passed) {
      problems.push(`${spec.id}: the correct Fix option "${fix.id}" fails the tests.`);
    } else if (!fix.correct && passed) {
      problems.push(
        `${spec.id}: the wrong Fix option "${fix.id}" passes the tests, so it isn't wrong.`,
      );
    }
  }
  return problems;
}
