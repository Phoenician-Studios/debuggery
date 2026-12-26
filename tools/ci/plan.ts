/**
 * Decides which checks this run can skip, because they passed before on the same files. CI runs it
 * with plain Node before anything is installed, so it can't import a package.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { checkIds } from './checks.ts';
import { parseTree, planChecks, type ArtifactList } from './passedBefore.ts';

const { GITHUB_API_URL, GITHUB_OUTPUT, GITHUB_REPOSITORY, GITHUB_TOKEN } = process.env;
const runEverything = process.argv.includes('--all');

async function findArtifacts(name: string): Promise<ArtifactList> {
  if (runEverything) return { artifacts: [] };
  const url = `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/actions/artifacts?per_page=100&name=${name}`;
  const response = await fetch(url, {
    headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return (await response.json()) as ArtifactList;
}

const tree = execFileSync('git', ['ls-tree', '-r', '-z', 'HEAD'], {
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
});
const { markers, passed } = await planChecks(parseTree(tree), findArtifacts);

for (const check of checkIds) {
  console.log(`${check}: ${passed.includes(check) ? 'passed before on these files' : 'runs'}`);
}
if (GITHUB_OUTPUT) {
  appendFileSync(
    GITHUB_OUTPUT,
    `markers=${JSON.stringify(markers)}\npassed=${JSON.stringify(passed)}\n`,
  );
}
