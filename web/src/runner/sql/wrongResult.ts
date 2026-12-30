import type { ComparedTable, TableComparison } from '../project.ts';
import { readTable, type ResultTable } from './resultTable.ts';
import { asKey, markDifferences, type Marks, type Row } from './rowMarks.ts';

/** Enough to see what went wrong. A join without a condition can return thousands of rows. */
const maxRows = 20;

interface WrongResult {
  /** What the marks in the tables can't say. */
  message?: string;
  comparison: TableComparison;
}

/** Says what's wrong with the result of a query, or nothing when it's the expected one. */
export function wrongResult(expected: string, received: ResultTable): WrongResult | undefined {
  const wanted = readTable(expected);
  const returned = received.columns.length;
  if (wanted.columns.length !== returned) {
    return {
      message: `Your query returns ${returned} ${returned === 1 ? 'column' : 'columns'}. The test expects ${wanted.columns.length}.`,
      comparison: { kind: 'tables', expected: withMarks(wanted), received: withMarks(received) },
    };
  }

  const wantedRows = wanted.rows.map(comparable);
  const receivedRows = received.rows.map(comparable);
  if (isSame(wantedRows.map(asKey), receivedRows.map(asKey))) return undefined;

  if (isSame(wantedRows.map(asKey).toSorted(), receivedRows.map(asKey).toSorted())) {
    return {
      message: 'These are the right rows, in the wrong order.',
      comparison: { kind: 'tables', expected: withMarks(wanted), received: withMarks(received) },
    };
  }

  const marks = markDifferences(wantedRows, receivedRows, maxRows);
  return {
    comparison: {
      kind: 'tables',
      expected: withMarks(wanted, marks.wanted),
      received: withMarks(received, marks.received),
    },
  };
}

/** `count` returns 3, and `sum` over a `numeric` column 3.00. Both are right. */
const comparable = (row: Row): Row =>
  row.map((value) => value?.replace(/^(-?\d+)(?:\.0+|(\.\d*?[1-9])0*)$/, '$1$2') ?? null);

const isSame = (wanted: readonly string[], received: readonly string[]) =>
  wanted.length === received.length && wanted.every((row, index) => row === received[index]);

function withMarks({ columns, rows }: ResultTable, marks: readonly Marks[] = []): ComparedTable {
  return {
    columns: [...columns],
    rows: rows.slice(0, maxRows).map((row, index) => ({
      values: [...row],
      differs: [...(marks[index] ?? row.map(() => false))],
    })),
    rowsLeft: Math.max(0, rows.length - maxRows),
  };
}
