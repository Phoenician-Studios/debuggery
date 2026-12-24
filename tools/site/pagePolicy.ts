import { createHash } from 'node:crypto';
import { linesUnder } from './headersFile.ts';

const inlineScript = /<script>([\s\S]*?)<\/script[^>]*>/gi;

/** Finds out if a build would leave a page without its policy, or block a script written into it. */
export function pagePolicyProblems(headers: string, html: string, page: string): string[] {
  const policy = linesUnder('/*', headers).find((line) =>
    line.startsWith('Content-Security-Policy:'),
  );
  if (!policy) return ['_headers has to give /* a Content-Security-Policy.'];
  return [...html.matchAll(inlineScript)]
    .map(([, script = '']) => `'sha256-${createHash('sha256').update(script).digest('base64')}'`)
    .filter((hash) => !policy.includes(hash))
    .map((hash) => `The policy in _headers blocks a script in ${page}. Allow it with ${hash}`);
}
