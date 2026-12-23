import { describe, expect, it } from 'vitest';
import type { LevelProject } from '../levels/recording.ts';
import type { RunResult, TestResult } from '../runner/project.ts';
import { hiddenTestsFor, judgeWrittenFix, visibleTestsFor } from './writtenFix.ts';

const project: LevelProject = {
  files: {
    'src/total.js': 'export const total = (xs) => xs[0];',
    'test/total.test.js': 'visible',
    'test/total-hidden.test.js': 'hidden',
  },
  visibleTests: ['test/total.test.js'],
  hiddenTests: ['test/total-hidden.test.js'],
};
const fix = { project, file: 'src/total.js', code: 'export const total = (xs) => 0;' };

function finished(...passed: boolean[]): RunResult {
  const tests: TestResult[] = passed.map((each, index) => ({
    name: `test ${index}`,
    passed: each,
  }));
  return { tests, logs: [], outcome: { kind: 'finished' } };
}
const crashed: RunResult = { tests: [], logs: [], outcome: { kind: 'crashed', message: 'nope' } };
const timedOut: RunResult = { tests: [], logs: [], outcome: { kind: 'timed-out', seconds: 5 } };

describe('the projects for a written fix', () => {
  it('swap the player’s code in and keep every other file', () => {
    const visible = visibleTestsFor(fix);
    expect(visible.files).toEqual({ ...project.files, 'src/total.js': fix.code });
    expect(visible.entries).toEqual(['test/total.test.js']);
    expect(hiddenTestsFor(fix).entries).toEqual(['test/total-hidden.test.js']);
    expect(hiddenTestsFor(fix).files['src/total.js']).toBe(fix.code);
  });

  it('leave the Level’s own project alone', () => {
    visibleTestsFor(fix);
    expect(project.files['src/total.js']).toBe('export const total = (xs) => xs[0];');
  });
});

describe('judgeWrittenFix', () => {
  it('is fixed when every Visible and Hidden test passes', () => {
    expect(judgeWrittenFix(finished(true), finished(true, true))).toBe('fixed');
  });

  it('misses when the Visible tests pass and a Hidden one fails', () => {
    expect(judgeWrittenFix(finished(true), finished(true, false))).toBe('misses-hidden');
  });

  it('is not ready while a Visible test fails or the code does not run', () => {
    expect(judgeWrittenFix(finished(false), null)).toBe('not-yet');
    expect(judgeWrittenFix(crashed, null)).toBe('not-yet');
    expect(judgeWrittenFix(timedOut, null)).toBe('not-yet');
  });

  it('is not ready when the Hidden tests did not get to finish', () => {
    expect(judgeWrittenFix(finished(true), null)).toBe('not-yet');
    expect(judgeWrittenFix(finished(true), timedOut)).toBe('not-yet');
    expect(judgeWrittenFix(finished(true), crashed)).toBe('not-yet');
  });
});
