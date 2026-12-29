import pg from 'pg';

/** The PostgreSQL server that the lessons' examples run on. */
export const serverUrl =
  process.env.LESSONS_DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/postgres';

export async function connect(url: string): Promise<pg.Client> {
  const client = new pg.Client({
    connectionString: url,
    // Every value as the text the server sent, so nothing is lost on the way to the page.
    types: { getTypeParser: () => (value: string) => value },
  });
  // A connection that's dropped while idle would otherwise end the whole run.
  client.on('error', () => {});
  await client.connect();
  return client;
}

/**
 * Makes an empty database for an example, and removes it afterwards, also when a connection to it
 * is still open.
 */
export async function inNewDatabase<Result>(
  server: pg.Client,
  exampleName: string,
  run: (url: string) => Promise<Result>,
): Promise<Result> {
  const database = `lesson_${exampleName.replaceAll('-', '_')}`;
  await server.query(`drop database if exists ${database} with (force)`);
  await server.query(`create database ${database}`);
  const url = new URL(serverUrl);
  // Some servers' addresses begin with the short form, postgres://, which SQLAlchemy refuses.
  url.protocol = 'postgresql:';
  url.pathname = `/${database}`;
  try {
    return await run(url.href);
  } finally {
    await server.query(`drop database ${database} with (force)`);
  }
}
