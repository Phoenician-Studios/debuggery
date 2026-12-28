import { describe, expect, it } from 'vitest';
import type { ComparedTable } from '../project.ts';
import { wrongResult } from './wrongResult.ts';

const expected = `
 station | rides
---------+-------
 Museum  | 2
 Harbor  | 0`.slice(1);

const columns = ['station', 'rides'];
const compare = (...rows: string[][]) => wrongResult(expected, { columns, rows });

/** Each row as text, with stars around the values that are marked. */
const marked = (table: ComparedTable | undefined) =>
  table?.rows.map(({ values, differs }) =>
    values.map((value, column) => (differs[column] ? `*${value}*` : value)).join(' '),
  );
const marksOf = (result: ReturnType<typeof wrongResult>) => ({
  expected: marked(result?.comparison.expected),
  received: marked(result?.comparison.received),
});

describe('comparing a result with the expected one', () => {
  it('accepts the same rows in the same order', () => {
    expect(compare(['Museum', '2'], ['Harbor', '0'])).toBeUndefined();
  });

  it('looks at what the columns hold, and not at their names', () => {
    const rows = [
      ['Museum', '2'],
      ['Harbor', '0'],
    ];
    expect(wrongResult(expected, { columns: ['name', 'count'], rows })).toBeUndefined();
  });

  it('takes 3 and 3.00 for the same number', () => {
    expect(compare(['Museum', '2.00'], ['Harbor', '0.0'])).toBeUndefined();
  });

  it('marks only the value that is wrong in a row', () => {
    const result = compare(['Museum', '2'], ['Harbor', '1']);
    expect(marksOf(result)).toEqual({
      expected: ['Museum 2', 'Harbor *0*'],
      received: ['Museum 2', 'Harbor *1*'],
    });
    expect(result?.message).toBeUndefined();
  });

  it('compares the rows that belong together, wherever they are', () => {
    expect(marksOf(compare(['Harbor', '2'], ['Museum', '0']))).toEqual({
      expected: ['Museum *2*', 'Harbor *0*'],
      received: ['Harbor *2*', 'Museum *0*'],
    });
  });

  it('marks a whole row that is missing, and one that does not belong', () => {
    expect(marksOf(compare(['Museum', '2'], ['Old Mill', '7']))).toEqual({
      expected: ['Museum 2', '*Harbor* *0*'],
      received: ['Museum 2', '*Old Mill* *7*'],
    });
    expect(marksOf(compare(['Museum', '2']))).toEqual({
      expected: ['Museum 2', '*Harbor* *0*'],
      received: ['Museum 2'],
    });
  });

  it('marks a row that was returned once too often', () => {
    expect(marksOf(compare(['Museum', '2'], ['Museum', '2'], ['Harbor', '0'])).received).toEqual([
      'Museum 2',
      '*Museum* *2*',
      'Harbor 0',
    ]);
  });

  it('says so when only the order is wrong, and marks none of the values, which are right', () => {
    const result = compare(['Harbor', '0'], ['Museum', '2']);
    expect(result?.message).toBe('These are the right rows, in the wrong order.');
    expect(marksOf(result).received).toEqual(['Harbor 0', 'Museum 2']);
  });

  it('says how many columns to return, and marks nothing, when the number is wrong', () => {
    const result = wrongResult(expected, { columns: ['station'], rows: [['Museum'], ['Harbor']] });
    expect(result?.message).toBe('Your query returns 1 column. The test expects 2.');
    expect(marksOf(result).received).toEqual(['Museum', 'Harbor']);
  });

  it('shows only the first rows of a result that is far too long', () => {
    const rows = Array.from({ length: 5000 }, (_, index) => ['Museum', String(index + 1)]);
    const received = compare(...rows)?.comparison.received;
    expect(received?.rows).toHaveLength(20);
    expect(received?.rowsLeft).toBe(4980);
  });
});
