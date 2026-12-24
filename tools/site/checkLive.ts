import { setTimeout as wait } from 'node:timers/promises';
import { liveSiteProblems, untilFine, type Ask } from './liveSite.ts';

/** A release takes a few minutes to reach the site, and one failed request is no reason to email. */
const attempts = 10;
const pauseMs = 60_000;
const requestTimeoutMs = 15_000;

const [site, commit] = process.argv.slice(2);
if (!site || !commit) {
  console.error('Usage: pnpm site:check <address> <commit>');
  process.exit(2);
}

const ask: Ask = async (path) => {
  const response = await fetch(new URL(path, site), {
    signal: AbortSignal.timeout(requestTimeoutMs),
  });
  return {
    status: response.status,
    contentType: response.headers.get('content-type') ?? 'nothing',
    body: await response.text(),
  };
};

const problems = await untilFine(
  async () => {
    const found = await liveSiteProblems(ask, commit);
    if (found.length > 0) console.log(found.join('\n'));
    return found;
  },
  attempts,
  () => wait(pauseMs),
);

if (problems.length > 0) {
  // GitHub shows these lines at the top of the run its email links to.
  for (const problem of problems) console.error(`::error title=${site} is broken::${problem}`);
  process.exit(1);
}
console.log(`${site} is up and serves ${commit}.`);
