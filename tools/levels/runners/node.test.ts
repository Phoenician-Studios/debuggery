import { describe, expect, it } from 'vitest';
import { nodeRunner } from './node.ts';

describe('nodeRunner.failedOnMissingApi', () => {
  it.each([
    ['TypeError: sums.emptySum is not a function', true],
    ['ReferenceError: emptySum is not defined', true],
    [
      "SyntaxError: The requested module '../src/sum.js' does not provide an export named 'x'",
      true,
    ],
    ['AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: 5 !== 6', false],
  ])('%s → %s', (output, expected) => {
    expect(nodeRunner.failedOnMissingApi(output)).toBe(expected);
  });
});
