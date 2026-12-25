import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod/mini';
import { exec } from '../../levels/runners/exec.ts';

const reportSchema = z.object({
  testResults: z.array(
    z.object({
      message: z.string(),
      assertionResults: z.array(
        z.object({
          title: z.string(),
          status: z.string(),
          failureMessages: z.array(z.string()),
        }),
      ),
    }),
  ),
});

/** The setup of a usual project: a page in memory, and jest-dom for `toHaveTextContent`. */
const configWith = (setup: readonly string[]) => `export default {
  // The packages are in this repo, outside of the folder with the example.
  server: { fs: { strict: false } },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ${JSON.stringify(['@testing-library/jest-dom/vitest', ...setup])},
  },
};
`;

/**
 * Runs the compiled tests in a folder with Vitest, which loads the files in `setup` before each of
 * them, and returns the lines a lesson shows.
 */
export async function runTests(folder: string, setup: readonly string[] = []): Promise<string> {
  const report = join(folder, 'report.json');
  await writeFile(join(folder, 'vitest.config.js'), configWith(setup));
  const vitest = join(process.cwd(), 'node_modules/vitest/vitest.mjs');
  const run = await exec(
    process.execPath,
    [vitest, 'run', `--root=${folder}`, '--reporter=json', `--outputFile=${report}`],
    { cwd: folder },
  );
  const text = await readFile(report, 'utf8').catch(() => undefined);
  return text === undefined ? run.output : linesOf(text);
}

/** A line for each test in a report, with why it failed, in the same form as for JUnit tests. */
export function linesOf(report: string): string {
  return reportSchema
    .parse(JSON.parse(report))
    .testResults.flatMap(({ message, assertionResults }) =>
      assertionResults.length === 0 ? [message] : assertionResults.flatMap(linesOfTest),
    )
    .join('\n');
}

type TestResult = z.infer<typeof reportSchema>['testResults'][number]['assertionResults'][number];

function linesOfTest({ title, status, failureMessages }: TestResult): string[] {
  if (status === 'passed') return [`✓ ${title}`];
  return [`✗ ${title}`, ...failureMessages.map((why) => `    ${why.split('\n')[0]}`)];
}
