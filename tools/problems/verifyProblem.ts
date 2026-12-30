import { existsSync } from 'node:fs';
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  hiddenTestPath,
  projectFor,
  solutionPath,
  visibleTestPath,
} from '../../web/src/problems/problem.ts';
import { problemSpecSchema, type ProblemSpec } from '../../web/src/catalog/problemSpec.ts';
import { otherLanguages, otherSolutionPaths } from '../../web/src/problems/otherSolution.ts';
import { allPassed } from '../../web/src/runner/project.ts';
import { runQueryInPlace } from '../../web/src/runner/sql/runQueryInPlace.ts';
import { readProblem } from '../whole-problems/readProblem.ts';
import { nodeRunner } from '../levels/runners/node.ts';
import { languageMistakes } from './languageMistakes.ts';

export async function readProblemSpec(problemDir: string): Promise<ProblemSpec> {
  const raw: unknown = JSON.parse(await readFile(join(problemDir, 'problem.json'), 'utf8'));
  return problemSpecSchema.parse(raw);
}

const extensions = { typescript: 'ts', sql: 'sql' } as const;

/**
 * Runs a coding problem's tests against its starter, its solution and each near-miss: in Node, or
 * on PostgreSQL for a Problem in SQL. Returns what's wrong with the problem, or an empty list when
 * only the solution passes.
 */
export async function verifyProblem(problemDir: string): Promise<string[]> {
  const spec = await readProblemSpec(problemDir);
  const { id, nearMisses, language } = spec;
  const extension = extensions[language];
  const scratch = await mkdtemp(join(tmpdir(), `debuggery-${id}-`));

  async function passesInNode(codePath: string): Promise<boolean> {
    const folder = join(scratch, codePath.replaceAll('/', '-'));
    await mkdir(folder);
    await writeFile(join(folder, 'package.json'), '{ "type": "module" }');
    await cp(join(problemDir, codePath), join(folder, solutionPath));
    for (const test of [visibleTestPath, hiddenTestPath]) {
      await cp(join(problemDir, test), join(folder, test));
    }
    return (await nodeRunner.run(folder)).passed;
  }

  async function passesOnPostgres(codePath: string): Promise<boolean> {
    const query = await readFile(join(problemDir, codePath), 'utf8');
    return allPassed(await runQueryInPlace(projectFor(readProblem(problemDir), query)));
  }

  const passes = (code: string) =>
    (language === 'sql' ? passesOnPostgres : passesInNode)(`${code}.${extension}`);

  try {
    const problems = await unlistedNearMisses(problemDir, nearMisses, extension);
    const others = otherLanguages.filter((other) =>
      existsSync(join(problemDir, otherSolutionPaths[other])),
    );
    for (const mistake of languageMistakes(spec, others)) problems.push(`${id}: ${mistake}`);
    if (await passes('starter')) problems.push(`${id}: the starter code already passes`);
    if (!(await passes('solution'))) problems.push(`${id}: the reference solution fails`);
    for (const nearMiss of nearMisses) {
      if (await passes(`near-misses/${nearMiss.id}`)) {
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
  extension: string,
): Promise<string[]> {
  const files = await readdir(join(problemDir, 'near-misses'));
  return files
    .filter((file) => !listed.some(({ id }) => file === `${id}.${extension}`))
    .map((file) => `${problemDir}: near-misses/${file} isn't listed in problem.json`);
}
