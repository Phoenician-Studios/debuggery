import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import type { FixTest } from '../../web/src/incidents/recording.ts';

const reporter = fileURLToPath(new URL('./testReporter.mjs', import.meta.url));
const resultsFile = 'test-results.ndjson';

const resultSchema = z.object({ name: z.string(), passed: z.boolean(), file: z.string() });

/** Makes Node's test runner write each result to a file in the project, next to its usual output. */
export function reportingEnv(projectDir: string): Record<string, string> {
  const reporters = [
    ['spec', 'stdout'],
    [reporter, join(projectDir, resultsFile)],
  ];
  return {
    NODE_OPTIONS: reporters
      .map(([name, to]) => `--test-reporter="${name}" --test-reporter-destination="${to}"`)
      .join(' '),
  };
}

/** What each Hidden test said in the last run, failed ones first. */
export async function hiddenTestResults(projectDir: string): Promise<FixTest[]> {
  const written = await readFile(join(projectDir, resultsFile), 'utf8');
  return written
    .split('\n')
    .filter(Boolean)
    .map((line) => resultSchema.parse(JSON.parse(line)))
    .filter(({ file }) => file.includes('.hidden.test.'))
    .map(({ name, passed }) => ({ name, passed }))
    .sort((a, b) => Number(a.passed) - Number(b.passed));
}
