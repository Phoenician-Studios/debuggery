import { linesUnder } from './headersFile.ts';

const rulePath = '/assets/worker-*';
/** The first line drops the policy every page has, which would stop players' code from running. */
const policy = ['! Content-Security-Policy', "Content-Security-Policy: connect-src 'none'"];

/**
 * Finds out if a build would let players' code make requests as the site. The rule matches the
 * Worker's script by name, so renaming that script would quietly switch the protection off.
 */
export function playerCodePolicyProblems(headers: string, assetNames: readonly string[]): string[] {
  const problems: string[] = [];
  if (!assetNames.some((name) => /^worker-.+\.js$/.test(name))) {
    problems.push(`No script matches ${rulePath}. Did the Runner's Worker change its name?`);
  }
  if (linesUnder(rulePath, headers).join('\n') !== policy.join('\n')) {
    problems.push(
      `_headers has to give ${rulePath} these lines, in this order: ${policy.join(', ')}`,
    );
  }
  return problems;
}
