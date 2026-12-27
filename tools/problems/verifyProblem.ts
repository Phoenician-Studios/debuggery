import { existsSync } from 'node:fs';
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  hiddenTestPath,
  problemSpecSchema,
  solutionPath,
  visibleTestPath,
  type ProblemSpec,
} from '../../web/src/problems/problem.ts';
import { otherLanguages, otherSolutionPaths } from '../../web/src/problems/otherSolution.ts';
import { nodeRunner } from '../levels/runners/node.ts';
import { languageMistakes } from './languageMistakes.ts';

export async function readProblemSpec(problemDir: string): Promise<ProblemSpec> {
  const raw: unknown = JSON.parse(await readFile(join(problemDir, 'problem.json'), 'utf8'));
  return problemSpecSchema.parse(raw);
}

/**
 * Runs a coding problem's tests in Node against its starter, its solution and each near-miss.
 * Returns what's wrong with the problem, or an empty list when only the solution passes.
 */
export async function verifyProblem(problemDir: string): Promise<string[]> {
  const { id, nearMisses, typeScriptOnly } = await readProblemSpec(problemDir);
  const scratch = await mkdtemp(join(tmpdir(), `debuggery-${id}-`));

  async function passes(codePath: string): Promise<boolean> {
    const folder = join(scratch, codePath.replaceAll('/', '-'));
    await mkdir(folder);
    await writeFile(join(folder, 'package.json'), '{ "type": "module" }');
    await cp(join(problemDir, codePath), join(folder, solutionPath));
    for (const test of [visibleTestPath, hiddenTestPath]) {
      await cp(join(problemDir, test), join(folder, test));
    }
    return (await nodeRunner.run(folder)).passed;
  }

  try {
    const problems = await unlistedNearMisses(problemDir, nearMisses);
    const others = otherLanguages.filter((language) =>
      existsSync(join(problemDir, otherSolutionPaths[language])),
    );
    for (const mistake of languageMistakes(others, typeScriptOnly)) {
      problems.push(`${id}: ${mistake}`);
    }
    if (await passes('starter.ts')) problems.push(`${id}: the starter code already passes`);
    if (!(await passes('solution.ts'))) problems.push(`${id}: the reference solution fails`);
    for (const nearMiss of nearMisses) {
      if (await passes(`near-misses/${nearMiss.id}.ts`)) {
        problems.push(`${id}: no test catches the near-miss ${nearMiss.id}`);
      }
    }
    return problems;
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

async function unlistedNearMisses(
  problemDir: string,
  listed: ProblemSpec['nearMisses'],
): Promise<string[]> {
  const files = await readdir(join(problemDir, 'near-misses'));
  return files
    .filter((file) => !listed.some(({ id }) => file === `${id}.ts`))
    .map((file) => `${problemDir}: near-misses/${file} isn't listed in problem.json`);
}
