import { describe, expect, it } from 'vitest';
import type { RoundSpec } from '../rounds/spec.ts';
import { describeFailedTask, describeRoundCheck } from './roundVerdict.ts';

const spec: RoundSpec = {
  id: 'shop',
  title: 'Shop',
  language: 'typescript',
  stack: 'Node, TypeScript',
  minutes: 45,
  tasks: [
    { id: 'totals', kind: 'bug', title: 'Totals are off by a penny', debrief: 'Rounding.' },
    { id: 'coupons', kind: 'feature', title: 'Add coupon codes', debrief: 'Validation.' },
  ],
  nearMisses: [],
};

describe('describeRoundCheck', () => {
  it('marks each task and counts what is done', () => {
    const lines = describeRoundCheck({
      spec,
      tasks: [
        { taskId: 'totals', passed: true, loaded: true, output: '' },
        { taskId: 'coupons', passed: false, loaded: true, output: 'not ok' },
      ],
      newTests: 'catches-the-bug',
      elapsedMs: 754_000,
    });
    expect(lines.slice(0, 2)).toEqual([
      '✔ Bug: Totals are off by a penny',
      '✘ Feature: Add coupon codes',
    ]);
    expect(lines).toContain('1 of 2 done after 12m 34s of the 45 minutes.');
    expect(lines.at(-1)).toMatch(/^Your new tests fail on the original code/);
  });

  it('says so when everything is done', () => {
    const lines = describeRoundCheck({
      spec,
      tasks: [
        { taskId: 'totals', passed: true, loaded: true, output: '' },
        { taskId: 'coupons', passed: true, loaded: true, output: '' },
      ],
      newTests: 'misses-the-bug',
      elapsedMs: 30_000,
    });
    expect(lines).toContain('All 2 done, Hidden tests included, in 30s of the 45 minutes.');
    expect(lines.at(-1)).toMatch(/don't catch any of the bugs/);
  });

  it('counts a task with no result as not done', () => {
    const lines = describeRoundCheck({ spec, tasks: [], newTests: 'no-new-tests', elapsedMs: 0 });
    expect(lines).toContain('0 of 2 done after 0s of the 45 minutes.');
    expect(lines.at(-1)).toMatch(/haven't added any tests/);
  });

  it.each([
    ['only-edited-existing-tests', /new files/],
    ['uses-api-missing-from-original', /doesn't have/],
  ] as const)('explains %s', (newTests, note) => {
    const lines = describeRoundCheck({ spec, tasks: [], newTests, elapsedMs: 0 });
    expect(lines.at(-1)).toMatch(note);
  });
});

describe('describeFailedTask', () => {
  it('lists the failing tests by name', () => {
    const output = [
      'ok 1 - totals add up',
      'not ok 2 - a penny is not lost',
      '  ---',
      '    not ok 3 - nested case',
    ].join('\n');
    expect(describeFailedTask(output)).toEqual(['  - a penny is not lost', '  - nested case']);
  });

  it("reads the spec reporter's output and lists each failure once", () => {
    const output = [
      '✔ totals add up (0.4ms)',
      '✖ a penny is not lost (1.2ms)',
      '✖ /tmp/x/test/round-totals.test.ts (30ms)',
      'ℹ tests 2',
      '✖ failing tests:',
      '',
      'test at test/round-totals.test.ts:4:1',
      '✖ a penny is not lost (1.2ms)',
      '  AssertionError: 1 !== 2',
    ].join('\n');
    expect(describeFailedTask(output)).toEqual(['  - a penny is not lost']);
  });

  it('leaves out the line for a whole test file', () => {
    const output = 'not ok 1 - /tmp/x/test/round-totals.test.ts\nnot ok 2 - rounding';
    expect(describeFailedTask(output)).toEqual(['  - rounding']);
  });

  it('shows the start of the output when no test ran', () => {
    const output = `The project doesn't load:\nSyntaxError: Unexpected token\n${'line\n'.repeat(30)}`;
    const lines = describeFailedTask(output);
    expect(lines[0]).toBe("The project doesn't load:");
    expect(lines).toHaveLength(20);
  });
});
