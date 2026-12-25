/**
 * pnpm levels:record [id...]   runs every Level (or just the ones named) and writes its Recording
 * pnpm levels:check  [id...]   runs them the same way, but fails if a committed Recording is stale
 */
import { join } from 'node:path';
import { recordAll } from '../recordAll.ts';
import { verifyLevel } from './verify.ts';

await recordAll({
  sourceDir: join(process.cwd(), 'levels'),
  recordingsDir: join(process.cwd(), 'web', 'src', 'levels', 'recordings'),
  command: 'levels:record',
  record: verifyLevel,
});
