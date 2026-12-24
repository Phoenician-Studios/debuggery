import { PGlite } from '@electric-sql/pglite';
import { pg_buffercache } from '@electric-sql/pglite/contrib/pg_buffercache';
import type { Database } from '../src/database.ts';

interface Plan {
  'Shared Read Blocks': number;
}

/** PostgreSQL itself, running inside this process. Starting it takes a second, so tests share it. */
const postgres = new PGlite({ extensions: { pg_buffercache } });

/** Has to be called at the end, or the process stays around for another ten seconds. */
export async function stopPostgres(): Promise<void> {
  if (!postgres.closed) await postgres.close();
}

/** An empty database that says how much its queries read. */
export class TestDatabase implements Database {
  /** The last query that read something, and how many blocks came from disk for it. */
  lastRead = { sql: '', values: [] as unknown[], blocks: 0 };
  private readonly onBlocksRead: (blocks: number) => void;

  private constructor(onBlocksRead: (blocks: number) => void) {
    this.onBlocksRead = onBlocksRead;
  }

  static async empty(onBlocksRead: (blocks: number) => void): Promise<TestDatabase> {
    await postgres.exec(`
      drop schema public cascade;
      create schema public;
      create extension pg_buffercache;
    `);
    // The planner goes by a random sample of the rows. Large enough to hold them all, it always
    // comes to the same plan.
    await postgres.exec('set default_statistics_target = 1500');
    return new TestDatabase(onBlocksRead);
  }

  /** Runs statements that don't return anything, such as the ones that make the tables. */
  async run(statements: string): Promise<void> {
    await postgres.exec(statements);
  }

  /** Runs the query as if nobody had asked for this data lately, and counts the blocks it reads. */
  async query<Row>(sql: string, values: unknown[] = []): Promise<Row[]> {
    if (/^\s*select/i.test(sql)) {
      const blocks = await this.countBlocks(sql, values);
      this.lastRead = { sql, values, blocks };
      this.onBlocksRead(blocks);
    }
    return (await postgres.query<Row>(sql, values)).rows;
  }

  /** What PostgreSQL says about how it ran the last query. */
  async explainLastRead(): Promise<string> {
    const { sql, values } = this.lastRead;
    const rows = await this.explainFromDisk<string>(sql, values, 'text');
    return rows.join('\n');
  }

  private async countBlocks(sql: string, values: unknown[]): Promise<number> {
    const [plans] = await this.explainFromDisk<[{ Plan: Plan }]>(sql, values, 'json');
    if (!plans) throw new Error('PostgreSQL returned no plan');
    return plans[0].Plan['Shared Read Blocks'];
  }

  private async explainFromDisk<Line>(
    sql: string,
    values: unknown[],
    format: 'text' | 'json',
  ): Promise<Line[]> {
    // Planning reads the catalog the first time, which would show up in the plan.
    await postgres.query(`explain ${sql}`, values);
    await postgres.query('select pg_buffercache_evict_all()');
    const options = `analyze, buffers, costs off, timing off, summary off, format ${format}`;
    const { rows } = await postgres.query<{ 'QUERY PLAN': Line }>(
      `explain (${options}) ${sql}`,
      values,
    );
    return rows.map((row) => row['QUERY PLAN']);
  }
}
