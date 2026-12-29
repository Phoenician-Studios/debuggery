import { PGlite } from '@electric-sql/pglite';
import { afterAll, describe, expect, it } from 'vitest';
import type { RunEvent } from '../project.ts';
import { executeQuery } from './executeQuery.ts';

const database = await PGlite.create();
afterAll(() => database.close());

const tables = `
create table author (id int primary key, name text not null);
create table book (id int primary key, author_id int not null references author);`;

const test = `
-- test: counts the books of each author
insert into author values (1, 'Mara'), (2, 'Otis');
insert into book values (1, 1), (2, 1);
-- expect:
--  author | books
-- --------+-------
--  Mara   | 2
--  Otis   | 0
`;

const solution = `
select author.name as author, count(book.id) as books
from author left join book on book.author_id = author.id
group by author.id order by books desc;`;

/** Runs a query against the test above, on the one database that all of these tests share. */
async function eventsOf(query: string): Promise<RunEvent[]> {
  const events: RunEvent[] = [];
  const files = { 'tables.sql': tables, 'query.sql': query, 'visible.test.sql': test };
  await executeQuery({ files, entries: ['visible.test.sql'] }, database, (event) =>
    events.push(event),
  );
  return events;
}

/** The last word on the query: its only test, or why it didn't get that far. */
async function outcomeOf(query: string): Promise<RunEvent | undefined> {
  return (await eventsOf(query)).findLast(({ kind }) => kind !== 'finished');
}

const passed = {
  kind: 'test-finished',
  test: { name: 'counts the books of each author', passed: true },
};

describe('running a query', () => {
  it('passes a test when the query returns what it expects', async () => {
    expect(await eventsOf(solution)).toEqual([
      { kind: 'started' },
      { kind: 'test-started', name: 'counts the books of each author' },
      {
        kind: 'test-finished',
        test: { name: 'counts the books of each author', passed: true },
      },
      { kind: 'finished' },
    ]);
  });

  it.each([
    ['deletes rows', 'with gone as (delete from author returning *) select * from gone'],
    ['changes a setting', "select set_config('search_path', 'nowhere', false)"],
  ])('starts each test clean after a query that %s', async (_what, query) => {
    await eventsOf(query);
    expect(await outcomeOf(solution)).toEqual(passed);
  });

  it('fails a test with what PostgreSQL said about its rows', async () => {
    expect(await outcomeOf('select 1 / (id - id) from author')).toEqual({
      kind: 'test-finished',
      test: { name: 'counts the books of each author', passed: false, message: 'division by zero' },
    });
  });

  it("says once, with its line, that PostgreSQL can't read the query", async () => {
    expect(await outcomeOf('select name,\n  titel\nfrom author')).toEqual({
      kind: 'crashed',
      message: 'column "titel" does not exist',
      place: { path: 'query.sql', line: 2 },
    });
  });

  it.each([
    ['no query yet', '-- Write your query here.'],
    ['a statement that returns nothing', 'drop table author'],
    ['the end of a transaction', 'commit'],
  ])('refuses %s without running it', async (_what, query) => {
    expect(await outcomeOf(query)).toEqual({
      kind: 'crashed',
      message: 'This isn’t a query. Write a select statement.',
    });
  });

  it('refuses more than one statement', async () => {
    expect(await outcomeOf('select 1; drop table author')).toEqual({
      kind: 'crashed',
      message: 'Write one statement. This is more than one.',
    });
  });
});
