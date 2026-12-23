/**
 * pnpm incidents:record [id...]   runs every incident (or just the ones named) and writes its Recording
 * pnpm incidents:check  [id...]   runs them the same way, but fails if a committed Recording is stale
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { recordIncident } from './verify.ts';

const incidentsDir = join(process.cwd(), 'incidents');
const recordingsDir = join(process.cwd(), 'web', 'src', 'incidents', 'recordings');

async function listIncidentIds(): Promise<string[]> {
  const entries = await readdir(incidentsDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const namedIds = args.filter((arg) => !arg.startsWith('--'));
const ids = namedIds.length > 0 ? namedIds : await listIncidentIds();

await mkdir(recordingsDir, { recursive: true });
const problems: string[] = [];
for (const id of ids) {
  const recordingFile = join(recordingsDir, `${id}.json`);
  try {
    const recording = await recordIncident(join(incidentsDir, id), console.log);
    const fresh = `${JSON.stringify(recording, null, 2)}\n`;
    const committed = existsSync(recordingFile) ? await readFile(recordingFile, 'utf8') : '';
    if (!checkOnly) await writeFile(recordingFile, fresh);
    else if (committed !== fresh) {
      problems.push(`${id}: the Recording is out of date. Run pnpm incidents:record ${id}`);
    }
    console.log(`${id}: done`);
  } catch (error) {
    problems.push(error instanceof Error ? error.message : String(error));
  }
}
if (problems.length > 0) {
  console.error(`\n${problems.join('\n\n')}`);
  process.exitCode = 1;
}
