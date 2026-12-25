import { describe, expect, it } from 'vitest';
import { linesOf } from './checkers/vitest.ts';

const report = (...testResults: object[]) => JSON.stringify({ testResults });
const passed = { title: 'adds an item', status: 'passed', failureMessages: [] };
const failed = {
  title: 'ignores an empty one',
  status: 'failed',
  failureMessages: ['AssertionError: expected 1 to be +0\n    at List.test.tsx:9:3'],
};

describe('linesOf', () => {
  it('has a line for each test, and the reason under one that failed', () => {
    const file = { message: '', assertionResults: [passed, failed] };
    expect(linesOf(report(file)).split('\n')).toEqual([
      '✓ adds an item',
      '✗ ignores an empty one',
      '    AssertionError: expected 1 to be +0',
    ]);
  });

  it('says why a file has no tests', () => {
    const file = { message: 'Cannot find module ./List', assertionResults: [] };
    expect(linesOf(report(file))).toBe('Cannot find module ./List');
  });
});
