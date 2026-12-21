/**
 * pnpm levels:record [id...]   runs every Level (or the ones named) and writes recordings/
 * pnpm levels:check  [id...]   the same, but fails if a committed Recording is out of date
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { verifyLevel } from './verify.ts';

const root = process.cwd();
const levelsDir = join(root, 'levels');
const recordingsDir = join(root, 'web', 'src', 'levels', 'recordings');

async function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const named = args.filter((a) => !a.startsWith('--'));
  const all = (await readdir(levelsDir, { withFileTypes: true }))
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
  const ids = named.length > 0 ? named : all;

  await mkdir(recordingsDir, { recursive: true });
  const failures: string[] = [];
  for (const id of ids) {
    const started = Date.now();
    try {
      const recording = await verifyLevel(join(levelsDir, id), (msg) => console.log(msg));
      const text = `${JSON.stringify(recording, null, 2)}\n`;
      const file = join(recordingsDir, `${id}.json`);
      if (check) {
        const committed = existsSync(file) ? await readFile(file, 'utf8') : '';
        if (committed !== text) {
          failures.push(
            `${id}: the committed Recording is out of date. Run pnpm levels:record ${id}`,
          );
        }
      } else {
        await writeFile(file, text);
      }
      console.log(`${id}: ok in ${((Date.now() - started) / 1000).toFixed(1)}s`);
    } catch (error) {
      failures.push(error instanceof Error ? error.message : String(error));
    }
  }
  if (failures.length > 0) {
    console.error(`\n${failures.join('\n')}`);
    process.exit(1);
  }
}

await main();
