/**
 * pnpm solutions:check          runs the tests of every Problem's solution in Java and Python, and
 *                               fails unless they check the same things as the TypeScript ones
 * pnpm solutions:check python   checks only that language
 *
 * It needs the versions in web/src/languages/languages.ts, and Maven for JUnit. The TypeScript
 * solutions are checked by `pnpm problems:check`.
 */
import { existsSync } from 'node:fs';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { z } from 'zod/mini';
import { findLanguage } from '../../../web/src/languages/languages.ts';
import {
  otherLanguages,
  otherSolutionPaths,
  type OtherLanguage,
} from '../../../web/src/problems/otherSolution.ts';
import { versionMistakes } from '../../dsa/versionMistakes.ts';
import { readProblemSpec } from '../verifyProblem.ts';
import { differentTests } from './differentTests.ts';
import { runTests, type SolutionFolder } from './runTests.ts';
import { testMistakes } from './testMistakes.ts';

const problemsDir = join(process.cwd(), 'problems');

async function check(
  language: OtherLanguage,
  folders: readonly SolutionFolder[],
): Promise<string[]> {
  const wrongVersion = await versionMistakes(language);
  if (wrongVersion.length > 0) return wrongVersion;
  const scratchDir = await mkdtemp(join(tmpdir(), `debuggery-solutions-${language}-`));
  try {
    const printed = await runTests[language](folders, scratchDir);
    const mistakes = await Promise.all(
      folders.map(async ({ problemId }) => {
        const { testHints } = await readProblemSpec(join(problemsDir, problemId));
        const found = testMistakes(
          Object.keys(testHints),
          printed.get(problemId) ?? '',
          differentTests[problemId]?.[language],
        );
        return found.map((mistake) => `${problemId}/${language}: ${mistake}`);
      }),
    );
    return mistakes.flat();
  } finally {
    await rm(scratchDir, { recursive: true, force: true });
  }
}

async function main(wanted: readonly OtherLanguage[]): Promise<void> {
  const entries = await readdir(problemsDir, { withFileTypes: true });
  const problemIds = entries.filter((entry) => entry.isDirectory()).map(({ name }) => name);
  const checkLanguage = async (language: OtherLanguage) => {
    const folders = problemIds
      .filter((id) => existsSync(join(problemsDir, id, otherSolutionPaths[language])))
      .map((problemId) => ({ problemId, path: join(problemsDir, problemId, language) }));
    const mistakes = await check(language, folders);
    if (mistakes.length > 0) {
      console.error(mistakes.join('\n\n'));
      process.exitCode = 1;
    } else {
      console.log(`${findLanguage(language).name}: all ${folders.length} solutions pass`);
    }
  };
  await Promise.all(wanted.map(checkLanguage));
}

const args = process.argv.slice(2).map((arg) => z.enum(otherLanguages).parse(arg));
await main(args.length > 0 ? args : otherLanguages);
