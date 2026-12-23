import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { playerCodePolicyProblems } from './playerCodePolicy.ts';

const dist = fileURLToPath(new URL('../../dist/', import.meta.url));
const problems = playerCodePolicyProblems(
  readFileSync(`${dist}_headers`, 'utf8'),
  readdirSync(`${dist}assets`),
);
for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exitCode = 1;
