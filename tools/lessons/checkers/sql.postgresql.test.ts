import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type pg from 'pg';
import { connect, inNewDatabase, serverUrl } from '../databases.ts';
import { runScript } from './sql.ts';

let server: pg.Client;
let elsewhere: pg.Client;

beforeAll(async () => {
  server = await connect(serverUrl);
  elsewhere = await connect(serverUrl);
});

afterAll(async () => {
  await Promise.all([server.end(), elsewhere.end()]);
});

const printedBy = (name: string, script: string) =>
  inNewDatabase(server, name, (url) => runScript(script, url));

describe('runScript', () => {
  it('lets vacuum finish its work while a transaction is open in another database', async () => {
    await elsewhere.query('begin');
    await elsewhere.query('select pg_current_xact_id()');
    // The check asks for locks at any moment, so one vacuum could get through by luck.
    const tables = Array.from({ length: 20 }, (_, index) => `shelf_${index}`);
    const vacuums = tables.flatMap((table) => [
      `create table ${table} as select 1 as book;`,
      `vacuum ${table};`,
    ]);
    const finished = `select count(*) from pg_class
      where relname like 'shelf%' and relallvisible = relpages;`;

    const printed = await printedBy('vacuum', [...vacuums, finished].join('\n'));

    await elsewhere.query('rollback');
    expect(printed.split('\n').at(-1)?.trim()).toBe('20');
  });
});
