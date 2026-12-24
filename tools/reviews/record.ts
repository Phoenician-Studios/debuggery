/**
 * pnpm reviews:record [id...]   runs every code review (or just the ones named) and writes its Recording
 * pnpm reviews:check  [id...]   runs them the same way, but fails if a committed Recording is stale
 */
import { join } from 'node:path';
import { recordAll } from '../recordAll.ts';
import { recordReview } from './verify.ts';

await recordAll({
  sourceDir: join(process.cwd(), 'reviews'),
  recordingsDir: join(process.cwd(), 'web', 'src', 'reviews', 'recordings'),
  command: 'reviews:record',
  record: recordReview,
});
