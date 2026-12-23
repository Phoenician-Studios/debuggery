const rulePath = '/assets/worker-*';
const policy = "Content-Security-Policy: connect-src 'none'";

/**
 * Finds out if a build would let players' code make requests as the site. The rule matches the
 * Worker's script by name, so renaming that script would quietly switch the protection off.
 */
export function playerCodePolicyProblems(headers: string, assetNames: readonly string[]): string[] {
  const problems: string[] = [];
  if (!assetNames.some((name) => /^worker-.+\.js$/.test(name))) {
    problems.push(`No script matches ${rulePath}. Did the Runner's Worker change its name?`);
  }
  if (!linesUnder(rulePath, headers).includes(policy)) {
    problems.push(`_headers has to give ${rulePath} this line: ${policy}`);
  }
  return problems;
}

/** The indented lines that follow a path in a Cloudflare `_headers` file. */
function linesUnder(path: string, headers: string): string[] {
  const lines = headers.split('\n');
  const start = lines.indexOf(path);
  if (start === -1) return [];
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => !/^\s+\S/.test(line));
  return rest.slice(0, end === -1 ? undefined : end).map((line) => line.trim());
}
