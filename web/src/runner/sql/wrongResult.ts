import { formatTable, readTable, type ResultTable } from './resultTable.ts';

/** Enough to see what went wrong. A join without a condition can return thousands of rows. */
const maxRows = 20;

/** Says what's wrong with the result of a query, or nothing when it's the expected one. */
export function wrongResult(expected: string, received: ResultTable): string | undefined {
  const wanted = readTable(expected);
  const wantedRows = wanted.rows.map(comparable);
  const receivedRows = received.rows.map(comparable);
  if (wanted.columns.length === received.columns.length && isSame(wantedRows, receivedRows)) {
    return undefined;
  }
  const tables = `Expected:\n${expected}\n\nReceived:\n${firstRows(received)}`;
  return isSame(wantedRows.toSorted(), receivedRows.toSorted())
    ? `These are the right rows, in the wrong order.\n\n${tables}`
    : tables;
}

/** One text for each row. `count` returns 3, and `sum` over a `numeric` column 3.00. Both are right. */
const comparable = (row: ResultTable['rows'][number]) =>
  JSON.stringify(row.map((value) => value?.replace(/^(-?\d+)(?:\.0+|(\.\d*?[1-9])0*)$/, '$1$2')));

const isSame = (wanted: readonly string[], received: readonly string[]) =>
  wanted.length === received.length && wanted.every((row, index) => row === received[index]);

function firstRows({ columns, rows }: ResultTable): string {
  const table = formatTable(columns, rows.slice(0, maxRows));
  const left = rows.length - maxRows;
  return left > 0 ? `${table}\nand ${left.toLocaleString('en-US')} more` : table;
}
