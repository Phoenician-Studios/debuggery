import type { Outcome, RunEvent, RunResult, TestResult } from './project.ts';

/** Builds up a run's result from its events. */
export function createRunTranscript() {
  const logs: string[] = [];
  const tests: TestResult[] = [];
  let currentTest: string | undefined;

  return {
    add(event: RunEvent): void {
      if (event.kind === 'logged') logs.push(event.text);
      if (event.kind === 'test-started') currentTest = event.name;
      if (event.kind === 'test-finished') {
        tests.push(event.test);
        currentTest = undefined;
      }
    },
    endWith: (outcome: Outcome): RunResult => ({ logs, tests, outcome }),
    /** The test in progress, if there is one. */
    currentTest: () => currentTest,
  };
}
