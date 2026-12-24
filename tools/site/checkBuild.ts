import { globSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { firstLoadAssets, firstLoadBudgetKb, firstLoadProblem } from './firstLoad.ts';
import { pagePolicyProblems } from './pagePolicy.ts';
import { playerCodePolicyProblems } from './playerCodePolicy.ts';

const dist = fileURLToPath(new URL('../../dist/', import.meta.url));
const headers = readFileSync(`${dist}_headers`, 'utf8');
const html = readFileSync(`${dist}index.html`, 'utf8');
const problems = [
  ...playerCodePolicyProblems(headers, readdirSync(`${dist}assets`)),
  ...globSync('**/*.html', { cwd: dist }).flatMap((page) =>
    pagePolicyProblems(headers, readFileSync(dist + page, 'utf8'), page),
  ),
];

const assets = firstLoadAssets(html);
if (assets.length === 0) problems.push("Couldn't find any scripts or styles in index.html.");
const firstLoadBytes = ['index.html', ...assets]
  .map((file) => gzipSync(readFileSync(dist + file)).length)
  .reduce((total, bytes) => total + bytes, 0);
console.log(
  `First load: ${(firstLoadBytes / 1000).toFixed(1)} of ${firstLoadBudgetKb} kB compressed`,
);
const overBudget = firstLoadProblem(firstLoadBytes);
if (overBudget) problems.push(overBudget);

for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exitCode = 1;
