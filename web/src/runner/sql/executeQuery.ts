import type { PGlite } from '@electric-sql/pglite';
import type { Place, Project, RunEvent } from '../project.ts';
import { readQueryTests } from './queryTests.ts';
import type { ResultTable } from './resultTable.ts';
import { wrongResult } from './wrongResult.ts';

/** What a project in SQL has beside its test files. */
export const tablesPath = 'tables.sql';
export const queryPath = 'query.sql';

/** The part of the database that this needs. */
export type Database = Pick<PGlite, 'exec' | 'query' | 'describeQuery'>;

/**
 * The database stays open between tests and runs, because starting it takes seconds. What a query
 * did to it has to be gone before the next one. Every run is in the same time zone, everywhere.
 */
const startClean = `
  drop schema public cascade;
  create schema public;
  reset all;
  set time zone 'UTC';`;

/** Runs the player's query against every test, reporting the same events as `execute`. */
export async function executeQuery(
  { files, entries }: Project,
  database: Database,
  report: (event: RunEvent) => void,
): Promise<void> {
  const tables = files[tablesPath] ?? '';
  const query = files[queryPath] ?? '';
  const prepare = async (setup = '') => {
    await database.exec(startClean);
    await database.exec(tables);
    await database.exec(setup);
  };

  report({ kind: 'started' });
  await prepare();
  const mistake = await mistakeIn(query, database);
  if (mistake) {
    report({ kind: 'crashed', ...mistake });
    return;
  }
  for (const { name, setup, expected } of entries.flatMap((path) =>
    readQueryTests(files[path] ?? ''),
  )) {
    report({ kind: 'test-started', name });
    await prepare(setup);
    const message = await failureOf(query, expected, database);
    report({
      kind: 'test-finished',
      test: message === undefined ? { name, passed: true } : { name, passed: false, message },
    });
  }
  report({ kind: 'finished' });
}

/** What PostgreSQL finds before it looks at any rows, such as a column that doesn't exist. */
async function mistakeIn(
  query: string,
  database: Database,
): Promise<{ message: string; place?: Place } | undefined> {
  try {
    const { resultFields } = await database.describeQuery(query);
    if (resultFields.length > 0) return undefined;
    return { message: 'This isn’t a query. Write a select statement.' };
  } catch (error) {
    const message = messageOf(error);
    if (message.includes('multiple commands')) {
      return { message: 'Write one statement. This is more than one.' };
    }
    const position = positionOf(error);
    if (position === undefined) return { message };
    const line = query.slice(0, position).split('\n').length;
    return { message, place: { path: queryPath, line } };
  }
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** PostgreSQL counts the characters before the mistake, and sends the number as text. */
const positionOf = (error: unknown) =>
  error instanceof Error && 'position' in error && error.position !== undefined
    ? Number(error.position)
    : undefined;

async function failureOf(query: string, expected: string, database: Database) {
  try {
    return wrongResult(expected, await resultOf(query, database));
  } catch (error) {
    return messageOf(error);
  }
}

const asText = (value: string) => value;

async function resultOf(query: string, database: Database): Promise<ResultTable> {
  const { resultFields } = await database.describeQuery(query);
  const { fields, rows } = await database.query<(string | null)[]>(query, [], {
    rowMode: 'array',
    parsers: Object.fromEntries(resultFields.map(({ dataTypeID }) => [dataTypeID, asText])),
  });
  return { columns: fields.map(({ name }) => name), rows };
}
