/** What a query returned, with every value as the text that PostgreSQL sent. */
export interface ResultTable {
  columns: readonly string[];
  rows: readonly (readonly (string | null)[])[];
}

/** Lines rows up under their column names, the way psql does. */
export function formatTable(
  columns: readonly string[],
  rows: readonly (readonly (string | null)[])[],
): string {
  const cells = rows.map((row) => row.map((value) => value ?? 'null'));
  const widths = columns.map((name, column) =>
    Math.max(name.length, ...cells.map((row) => row[column]?.length ?? 0)),
  );
  const line = (values: readonly string[]) =>
    ` ${values.map((value, column) => value.padEnd(widths[column] ?? 0)).join(' | ')}`.trimEnd();
  const rule = widths.map((width) => '-'.repeat(width + 2)).join('+');
  return [line(columns), rule, ...cells.map(line)].join('\n');
}

/** The opposite of `formatTable`. A value can't have a `|` in it, or be the word null. */
export function readTable(table: string): ResultTable {
  const [names = '', , ...rows] = table.split('\n');
  const cells = (line: string) => line.split('|').map((cell) => cell.trim());
  return {
    columns: cells(names),
    rows: rows.map((row) => cells(row).map((cell) => (cell === 'null' ? null : cell))),
  };
}
