import { setTimeout as pause } from 'node:timers/promises';
import pg from 'pg';
import { difference, type Checker } from '../example.ts';
import { formatTable } from '../../../web/src/runner/sql/resultTable.ts';
import { readSteps } from '../sqlScript.ts';
import { finishes } from '../waiting.ts';

const serverUrl =
  process.env.LESSONS_DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/postgres';

/** The latest stable PostgreSQL. CI starts the same one. */
const wantedVersion = 19;

/** Runs each example in a new database, which is removed afterwards. */
export const checkSql: Checker = async (examples) => {
  const server = await connect(serverUrl);
  try {
    const { rows } = await server.query<{ version: string }>(
      "select current_setting('server_version') as version",
    );
    const version = rows[0]?.version ?? 'unknown';
    if (Number.parseInt(version, 10) !== wantedVersion) {
      return [`The database lessons need PostgreSQL ${wantedVersion}, and this is ${version}`];
    }

    const mistakes: string[] = [];
    for (const { name, code, output } of examples) {
      const database = `lesson_${name.replaceAll('-', '_')}`;
      await server.query(`drop database if exists ${database}`);
      await server.query(`create database ${database}`);
      try {
        mistakes.push(...difference(name, await runScript(code, database), output));
      } finally {
        await server.query(`drop database ${database} with (force)`);
      }
    }
    return mistakes;
  } finally {
    await server.end();
  }
};

async function connect(url: string): Promise<pg.Client> {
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

interface Session {
  client: pg.Client;
  pid: string;
  /** What the last statement printed, once it's done. */
  printed: string | undefined;
}

/** Sends the statements one at a time and returns what each connection saw, in order. */
async function runScript(script: string, database: string): Promise<string> {
  const url = new URL(serverUrl);
  url.pathname = `/${database}`;
  const observer = await connect(url.href);
  const sessions = new Map<string | undefined, Session>();
  const waiting = new Set<string | undefined>();
  const lines: string[] = [];

  const print = (who: string | undefined, text: string) => {
    if (text === '') return;
    const separator = text.includes('\n') ? '\n' : ' ';
    lines.push(who ? `${who}:${separator}${text}` : text);
  };

  try {
    for (const { who, statement } of readSteps(script)) {
      if (waiting.has(who)) throw new Error(`${who} is still waiting and can't send: ${statement}`);
      const session = sessions.get(who) ?? (await openSession(url.href));
      sessions.set(who, session);
      session.printed = undefined;
      void send(session.client, statement).then((printed) => (session.printed = printed));

      if (await isDone(session, observer)) {
        print(who, session.printed ?? '');
      } else {
        print(who, '(waiting)');
        waiting.add(who);
        // In a deadlock, PostgreSQL stops whoever has waited longest. This makes that certain.
        await pause(100);
      }
      // What just happened may have let someone else go on.
      for (const other of waiting) {
        const held = sessions.get(other);
        if (other === who || !held || !(await isDone(held, observer))) continue;
        print(other, held.printed ?? '');
        waiting.delete(other);
      }
    }
    if (waiting.size > 0) throw new Error(`Still waiting at the end: ${[...waiting].join(', ')}`);
    return lines.join('\n');
  } finally {
    await Promise.all([observer, ...[...sessions.values()].map(({ client }) => client)].map((client) => client.end())); // prettier-ignore
  }
}

async function openSession(url: string): Promise<Session> {
  const client = await connect(url);
  const { rows } = await client.query<{ pid: string }>('select pg_backend_pid() as pid');
  return { client, pid: rows[0]?.pid ?? '', printed: undefined };
}

/** Preparing a table is never what an example is about. */
const silent = new Set(['CREATE', 'ANALYZE', 'VACUUM']);

async function send(client: pg.Client, statement: string): Promise<string> {
  try {
    const { command, rowCount, fields, rows } = await client.query<(string | null)[]>({
      text: statement,
      rowMode: 'array',
    });
    if (fields.length > 0) {
      return formatTable(fields.map(({ name }) => name), rows); // prettier-ignore
    }
    if (silent.has(command)) return '';
    return rowCount === null ? command : `${command} ${rowCount}`;
  } catch (error) {
    return `ERROR: ${error instanceof Error ? error.message : String(error)}`;
  }
}

/** Waits for the statement to finish, or for it to be stuck behind another connection's lock. */
const isDone = (session: Session, observer: pg.Client): Promise<boolean> =>
  finishes({
    isDone: () => session.printed !== undefined,
    isStuck: () => isStuck(session.pid, observer),
    pause: () => pause(10),
  });

/** Not while two connections wait for each other, because PostgreSQL is about to end that. */
async function isStuck(pid: string, observer: pg.Client): Promise<boolean> {
  const { rows } = await observer.query<{ stuck: string }>(
    `select cardinality(pg_blocking_pids($1)) > 0
        and not exists (
          select from unnest(pg_blocking_pids($1)) as blocker
          where $1 = any (pg_blocking_pids(blocker))
        ) as stuck`,
    [pid],
  );
  return rows[0]?.stuck === 't';
}
