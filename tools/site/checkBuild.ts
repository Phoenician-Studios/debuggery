import { globSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { firstLoadAssets, firstLoadBudgetKb, firstLoadProblem } from './firstLoad.ts';
import { pageBudgetsKb, pageProblem, pageScript, scriptsBehind } from './pageScripts.ts';
import { pagePolicyProblems } from './pagePolicy.ts';
import { playerCodePolicyProblems } from './playerCodePolicy.ts';

const dist = fileURLToPath(new URL('../../dist/', import.meta.url));
const headers = readFileSync(`${dist}_headers`, 'utf8');
const html = readFileSync(`${dist}index.html`, 'utf8');
const assetNames = readdirSync(`${dist}assets`);
const problems = [
  ...playerCodePolicyProblems(headers, assetNames),
  ...globSync('**/*.html', { cwd: dist }).flatMap((page) =>
    pagePolicyProblems(headers, readFileSync(dist + page, 'utf8'), page),
  ),
];

const assets = firstLoadAssets(html);
if (assets.length === 0) problems.push("Couldn't find any scripts or styles in index.html.");
const firstLoadBytes = compressedBytes(['index.html', ...assets]);
console.log(
  `First load: ${(firstLoadBytes / 1000).toFixed(1)} of ${firstLoadBudgetKb} kB compressed`,
);
const overBudget = firstLoadProblem(firstLoadBytes);
if (overBudget) problems.push(overBudget);

for (const [page, budgetKb] of Object.entries(pageBudgetsKb)) {
  const script = pageScript(page, assetNames);
  if (!script) {
    problems.push(`Couldn't find the script of ${page}.`);
    continue;
  }
  const scripts = scriptsBehind(script, (file) => readFileSync(`${dist}assets/${file}`, 'utf8'));
  const bytes = compressedBytes(scripts.map((file) => `assets/${file}`));
  console.log(`${page}: ${(bytes / 1000).toFixed(1)} of ${budgetKb} kB of scripts compressed`);
  const problem = pageProblem(page, bytes, budgetKb);
  if (problem) problems.push(problem);
}

for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exitCode = 1;

/** How much these files of the build weigh once they're compressed. */
function compressedBytes(files: readonly string[]): number {
  return files.reduce((total, file) => total + gzipSync(readFileSync(dist + file)).length, 0);
}
