import type { RunResult } from '../runner/project.ts';

/**
 * What to do after a run that failed, going only by what the tests showed. Null when there's
 * nothing to add, because everything passed or the reason it stopped is already on screen.
 */
export function nextStep({ tests, outcome }: RunResult): string | null {
  if (outcome.kind === 'crashed') {
    return 'It stopped before the tests could start, so fix the error below first.';
  }
  const firstFailure = tests.find((test) => !test.passed);
  if (outcome.kind === 'timed-out' || !firstFailure) return null;

  const passed = tests.filter((test) => test.passed).length;
  if (passed === 0) {
    return `That’s normal early on. Take one test at a time, starting with “${firstFailure.name}”. There are hints if you want them.`;
  }
  return `The other ${passed === 1 ? 'one passes' : `${passed} pass`}. Look at “${firstFailure.name}” next.`;
}
