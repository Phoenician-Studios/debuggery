import { describe, expect, it } from 'vitest';
import type { AttemptReport } from './checkAttempt.ts';
import { describeAttempt, formatElapsed } from './verdict.ts';

const solved: AttemptReport = {
  passesAllTests: true,
  testOutput: '',
  regressionTest: 'catches-the-bug',
  changedSourceFiles: ['src/sum.js'],
  addedTestFiles: ['test/first.test.js'],
};

describe('describeAttempt', () => {
  it('celebrates a fix with a test that pins the bug down', () => {
    const lines = describeAttempt(solved, 125_000);
    expect(lines[0]).toMatch(/Every test passes.*2m 05s/);
    expect(lines[1]).toMatch(/really pins this bug down/);
  });

  it('asks for a regression test when a working fix has none', () => {
    const lines = describeAttempt({ ...solved, regressionTest: 'no-new-tests' }, 0);
    expect(lines.at(-1)).toMatch(/without adding a test/);
  });

  it("doesn't nag about tests while the fix still fails", () => {
    const lines = describeAttempt(
      { ...solved, passesAllTests: false, regressionTest: 'no-new-tests' },
      0,
    );
    expect(lines.join('\n')).not.toMatch(/test that fails before/);
  });

  it('notices when no source file has changed', () => {
    const lines = describeAttempt({ ...solved, passesAllTests: false, changedSourceFiles: [] }, 0);
    expect(lines[0]).toMatch(/haven't changed any source files/);
  });
});

describe('formatElapsed', () => {
  it.each([
    [0, '0s'],
    [59_400, '59s'],
    [60_000, '1m 00s'],
    [3_725_000, '62m 05s'],
    [-5, '0s'],
  ])('%i ms reads as %s', (elapsedMs, expected) => {
    expect(formatElapsed(elapsedMs)).toBe(expected);
  });
});
