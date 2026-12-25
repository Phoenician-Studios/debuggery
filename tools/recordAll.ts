import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DownloadError } from './levels/runners/types.ts';

interface Job {
  /** Has a folder for each item, named by its id. */
  sourceDir: string;
  recordingsDir: string;
  /** The script to run again when a Recording is out of date. */
  command: string;
  record: (itemDir: string, log: (message: string) => void) => Promise<unknown>;
}

/**
 * Records every item, or only the ones named on the command line. With --check it compares them to
 * the committed Recordings instead, and fails if one is out of date.
 */
export async function recordAll({ sourceDir, recordingsDir, command, record }: Job): Promise<void> {
  const args = process.argv.slice(2);
  const checkOnly = args.includes('--check');
  const namedIds = args.filter((arg) => !arg.startsWith('--'));
  const ids = namedIds.length > 0 ? namedIds : await listFolders(sourceDir);

  await mkdir(recordingsDir, { recursive: true });
  const problems: string[] = [];
  for (const id of ids) {
    const file = join(recordingsDir, `${id}.json`);
    try {
      const fresh = `${JSON.stringify(await record(join(sourceDir, id), console.log), null, 2)}\n`;
      const committed = existsSync(file) ? await readFile(file, 'utf8') : '';
      if (!checkOnly) await writeFile(file, fresh);
      else if (committed !== fresh) {
        problems.push(`${id}: the Recording is out of date. Run pnpm ${command} ${id}`);
      }
      console.log(`${id}: done`);
    } catch (error) {
      if (error instanceof DownloadError) throw error;
      problems.push(error instanceof Error ? error.message : String(error));
    }
  }
  if (problems.length > 0) {
    console.error(`\n${problems.join('\n\n')}`);
    process.exitCode = 1;
  }
}

async function listFolders(folder: string): Promise<string[]> {
  const entries = await readdir(folder, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => name)
    .sort();
}
