/**
 * pnpm incidents:record [id...]   runs every incident (or just the ones named) and writes its Recording
 * pnpm incidents:check  [id...]   runs them the same way, but fails if a committed Recording is stale
 */
import { join } from 'node:path';
import { recordAll } from '../recordAll.ts';
import { recordIncident } from './verify.ts';

await recordAll({
  sourceDir: join(process.cwd(), 'incidents'),
  recordingsDir: join(process.cwd(), 'web', 'src', 'incidents', 'recordings'),
  command: 'incidents:record',
  record: recordIncident,
});
