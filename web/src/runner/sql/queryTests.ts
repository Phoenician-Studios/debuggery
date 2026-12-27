/** One test of a query: the rows to insert first, and the result that the query has to return. */
export interface QueryTest {
  name: string;
  setup: string;
  /** A table laid out by `formatTable`. */
  expected: string;
}

const testStart = /^-- test: (.+)$/m;
const expectStart = /^-- expect:$/m;

/**
 * Reads a file such as `visible.test.sql`. Each test starts with `-- test:` and its name. The
 * table under `-- expect:` is in comments, so the whole file is SQL that a database can run.
 */
export function readQueryTests(source: string): QueryTest[] {
  const [, ...parts] = source.split(testStart);
  const tests: QueryTest[] = [];
  for (let index = 0; index < parts.length; index += 2) {
    const name = parts[index] ?? '';
    const [setup = '', table] = (parts[index + 1] ?? '').split(expectStart);
    if (table === undefined) throw new Error(`“${name}” has no “-- expect:”`);
    tests.push({ name, setup: setup.trim(), expected: withoutComments(table) });
  }
  return tests;
}

const withoutComments = (table: string) =>
  table
    .split('\n')
    .filter((line) => line.startsWith('-- '))
    .map((line) => line.slice('-- '.length).trimEnd())
    .join('\n');
