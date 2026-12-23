/**
 * pnpm rounds:check [id...]   checks every Round (or just the ones named) works as designed
 */
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { verifyRound } from './verify.ts';

const roundsDir = join(process.cwd(), 'rounds');

async function listRoundIds(): Promise<string[]> {
  const entries = await readdir(roundsDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

const namedIds = process.argv.slice(2);
const ids = namedIds.length > 0 ? namedIds : await listRoundIds();
const problems: string[] = [];
for (const id of ids) {
  const startedAt = Date.now();
  const found = await verifyRound(join(roundsDir, id), console.log);
  problems.push(...found);
  if (found.length === 0) {
    console.log(`${id}: ok in ${((Date.now() - startedAt) / 1000).toFixed(1)}s`);
  }
}
if (problems.length > 0) {
  console.error(`\n${problems.join('\n\n')}`);
  process.exitCode = 1;
}
