import { linesUnder } from './headersFile.ts';

const rulePath = '/assets/worker-*';
/** The first line drops the policy every page has, which would stop players' code from running. */
const policy = [
  '! Content-Security-Policy',
  "Content-Security-Policy: default-src 'none'; script-src 'unsafe-eval'",
];

/** One Worker runs players' TypeScript, and the other one runs their SQL. */
const workerCount = 2;

/**
 * Finds out if a build would let players' code load anything, or make requests as the site. The rule matches the
 * Workers' scripts by name, so renaming one would quietly switch its protection off.
 */
export function playerCodePolicyProblems(headers: string, assetNames: readonly string[]): string[] {
  const problems: string[] = [];
  const scripts = assetNames.filter((name) => /^worker-.+\.js$/.test(name));
  if (scripts.length !== workerCount) {
    problems.push(
      `${scripts.length} scripts match ${rulePath}, and it should be ${workerCount}. Did a Worker that runs players' code change its name?`,
    );
  }
  if (linesUnder(rulePath, headers).join('\n') !== policy.join('\n')) {
    problems.push(
      `_headers has to give ${rulePath} these lines, in this order: ${policy.join(', ')}`,
    );
  }
  return problems;
}
