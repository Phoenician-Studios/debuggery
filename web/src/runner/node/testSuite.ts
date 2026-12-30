import type { TestResult } from '../project.ts';

type Step = () => unknown;

interface RunHandlers {
  /** Waits until any stray error from the test has been reported. */
  caughtUp: () => Promise<void>;
  onStart: (name: string) => void;
  onFinish: (result: TestResult) => void;
  describeFailure: (error: unknown) => Pick<TestResult, 'message' | 'comparison'>;
}

/**
 * The parts of `node:test` our tests use, plus a way to run what was registered. Tests run one
 * at a time, in the order they were written.
 */
export function createTestSuite() {
  const tests: { name: string; body: Step }[] = [];
  const beforeEachSteps: Step[] = [];
  const afterEachSteps: Step[] = [];
  let strayError: { error: unknown } | null = null;

  async function firstFailure(steps: readonly Step[]): Promise<{ error: unknown } | null> {
    for (const step of steps) {
      try {
        await step();
      } catch (error) {
        return { error };
      }
    }
    return null;
  }

  async function run({ caughtUp, onStart, onFinish, describeFailure }: RunHandlers): Promise<void> {
    for (const { name, body } of tests) {
      onStart(name);
      strayError = null;
      const failed = await firstFailure([...beforeEachSteps, body]);
      const failedCleanup = await firstFailure(afterEachSteps);
      await caughtUp();

      const failure = failed ?? failedCleanup ?? strayError;
      onFinish(
        failure
          ? { name, passed: false, ...describeFailure(failure.error) }
          : { name, passed: true },
      );
    }
  }

  return {
    test: (name: string, body: Step) => void tests.push({ name, body }),
    beforeEach: (step: Step) => void beforeEachSteps.push(step),
    afterEach: (step: Step) => void afterEachSteps.push(step),
    run,
    hasTests: () => tests.length > 0,
    /** Fails the running test because of an error thrown outside it, like a lost rejection. */
    reportStrayError: (error: unknown) => {
      strayError ??= { error };
    },
  };
}
