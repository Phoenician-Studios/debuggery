import { downloadPostgres } from './postgresFiles.ts';
import { createQueryRunner } from './queryRunner.ts';

/** Runs a project in SQL against its tests, on PostgreSQL in the player's browser. */
export const runQuery = createQueryRunner({
  createWorker: () => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }),
  downloadPostgres,
});
