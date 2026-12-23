import { expect, it } from 'vitest';
import type { Outcome } from '../runner/project.ts';
import { nextStep } from './nextStep.ts';

const finished: Outcome = { kind: 'finished' };
const run = (passes: boolean[], outcome: Outcome = finished) => ({
  logs: [],
  tests: passes.map((passed, index) => ({ name: `test ${index + 1}`, passed })),
  outcome,
});

it('points to the first failing test and says how many pass', () => {
  expect(nextStep(run([true, false, true, false]))).toBe(
    'The other 2 pass. Look at “test 2” next.',
  );
  expect(nextStep(run([false, true]))).toBe('The other one passes. Look at “test 1” next.');
});

it('starts with the first test when none pass, and mentions the hints', () => {
  expect(nextStep(run([false, false]))).toMatch(/normal.*“test 1”.*hints/);
});

it('sends the player to the error when the code never ran', () => {
  expect(nextStep(run([], { kind: 'crashed', message: 'Oops' }))).toMatch(/error below/);
});

it.each([
  ['everything passes', run([true, true])],
  ['there were no tests', run([])],
  ['the run took too long', run([true, false], { kind: 'timed-out', seconds: 5 })],
])('adds nothing when %s', (_, result) => {
  expect(nextStep(result)).toBeNull();
});
