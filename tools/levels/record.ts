/**
 * pnpm levels:record [id...]   runs every Level (or just the ones named) and writes its Recording
 * pnpm levels:check  [id...]   runs them the same way, but fails if a committed Recording is stale
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Recording } from '../../web/src/levels/recording.ts';
import { verifyLevel } from './verify.ts';

const levelsDir = join(process.cwd(), 'levels');
const recordingsDir = join(process.cwd(), 'web', 'src', 'levels', 'recordings');

async function listLevelIds(): Promise<string[]> {
  const entries = await readdir(levelsDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function serialize(recording: Recording): string {
  return `${JSON.stringify(recording, null, 2)}\n`;
}

/** Returns a problem message when the committed Recording differs from the fresh one. */
async function compareWithCommitted(id: string, fresh: string): Promise<string | null> {
  const file = join(recordingsDir, `${id}.json`);
  const committed = existsSync(file) ? await readFile(file, 'utf8') : '';
  if (committed === fresh) return null;
  return `${id}: the committed Recording is out of date. Run pnpm levels:record ${id}`;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const checkOnly = args.includes('--check');
  const namedIds = args.filter((arg) => !arg.startsWith('--'));
  const ids = namedIds.length > 0 ? namedIds : await listLevelIds();

  await mkdir(recordingsDir, { recursive: true });
  const problems: string[] = [];
  for (const id of ids) {
    const startedAt = Date.now();
    try {
      const recording = serialize(await verifyLevel(join(levelsDir, id), console.log));
      if (checkOnly) {
        const problem = await compareWithCommitted(id, recording);
        if (problem) problems.push(problem);
      } else {
        await writeFile(join(recordingsDir, `${id}.json`), recording);
      }
      console.log(`${id}: ok in ${((Date.now() - startedAt) / 1000).toFixed(1)}s`);
    } catch (error) {
      problems.push(error instanceof Error ? error.message : String(error));
    }
  }
  if (problems.length > 0) {
    console.error(`\n${problems.join('\n')}`);
    process.exit(1);
  }
}

await main();
