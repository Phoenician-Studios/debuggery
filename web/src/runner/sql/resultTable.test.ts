import { describe, expect, it } from 'vitest';
import { formatTable, readTable } from './resultTable.ts';

describe('formatTable', () => {
  it('lines the columns up and shows a missing value', () => {
    expect(
      formatTable(
        ['id', 'name'],
        [
          ['1', 'Ana'],
          ['12', null],
        ],
      ),
    ).toBe([' id | name', '----+------', ' 1  | Ana', ' 12 | null'].join('\n'));
  });

  it('shows the column names when there are no rows', () => {
    expect(formatTable(['id'], [])).toBe(' id\n----');
  });
});

describe('readTable', () => {
  it.each([
    [
      {
        columns: ['id', 'name'],
        rows: [
          ['1', 'Ana Lee'],
          ['12', null],
        ],
      },
    ],
    [{ columns: ['id'], rows: [] }],
  ])('reads back what formatTable wrote', (table) => {
    expect(readTable(formatTable(table.columns, table.rows))).toEqual(table);
  });
});
