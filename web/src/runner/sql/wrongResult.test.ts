import { describe, expect, it } from 'vitest';
import { wrongResult } from './wrongResult.ts';

const expected = `
 station | rides
---------+-------
 Museum  | 2
 Harbor  | 0`.slice(1);

describe('comparing a result with the expected one', () => {
  it('accepts the same rows in the same order', () => {
    const rows = [
      ['Museum', '2'],
      ['Harbor', '0'],
    ];
    expect(wrongResult(expected, { columns: ['station', 'rides'], rows })).toBeUndefined();
  });

  it('shows both tables when a value is wrong', () => {
    const rows = [
      ['Museum', '2'],
      ['Harbor', '1'],
    ];
    expect(wrongResult(expected, { columns: ['station', 'rides'], rows })).toBe(
      `Expected:\n${expected}\n\nReceived:\n${expected.replace('| 0', '| 1')}`,
    );
  });

  it('looks at what the columns hold, and not at their names', () => {
    const rows = [
      ['Museum', '2'],
      ['Harbor', '0'],
    ];
    expect(wrongResult(expected, { columns: ['name', 'count'], rows })).toBeUndefined();
  });

  it('takes 3 and 3.00 for the same number', () => {
    const rows = [
      ['Museum', '2.00'],
      ['Harbor', '0.0'],
    ];
    expect(wrongResult(expected, { columns: ['station', 'rides'], rows })).toBeUndefined();
  });

  it('says so when only the order is wrong', () => {
    const rows = [
      ['Harbor', '0'],
      ['Museum', '2'],
    ];
    expect(wrongResult(expected, { columns: ['station', 'rides'], rows })).toMatch(
      /^These are the right rows, in the wrong order\.\n\nExpected:\n/,
    );
  });

  it('shows only the first rows of a result that is far too long', () => {
    const rows = Array.from({ length: 5000 }, (_, index) => ['Museum', String(index)]);
    const message = wrongResult(expected, { columns: ['station', 'rides'], rows });
    expect(message).toContain(' Museum  | 19\n');
    expect(message).not.toContain(' Museum  | 20\n');
    expect(message).toMatch(/\nand 4,980 more$/);
  });
});
