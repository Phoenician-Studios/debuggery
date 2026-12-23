/** pnpm problems:check [id...]   runs every coding problem's tests in Node, or just the ones named */
import { readdir } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { readProblemSpec, verifyProblem } from './verifyProblem.ts';

const problemsDir = join(process.cwd(), 'problems');

async function listProblemIds(): Promise<string[]> {
  const entries = await readdir(problemsDir, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
}

const named = process.argv.slice(2);
const mistakes: string[] = [];
for (const folder of named.length > 0 ? named : await listProblemIds()) {
  const problemDir = join(problemsDir, folder);
  const { id } = await readProblemSpec(problemDir);
  if (id !== basename(problemDir)) mistakes.push(`${folder}: its id is ${id}`);
  const found = await verifyProblem(problemDir);
  mistakes.push(...found);
  console.log(`${folder}: ${found.length === 0 ? 'ok' : 'has problems'}`);
}
if (mistakes.length > 0) {
  console.error(`\n${mistakes.join('\n')}`);
  process.exit(1);
}
