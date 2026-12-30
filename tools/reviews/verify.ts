import { mkdtemp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  reviewRecordingSchema,
  type ReviewRecording,
} from '../../web/src/catalog/reviewRecording.ts';
import { diffFiles } from '../incidents/fileDiff.ts';
import type { TestResult } from '../incidents/testResult.ts';
import { copyTree, listFiles } from '../levels/files.ts';
import { packagesDir, reviewLanguages } from './languages.ts';
import { readReviewSpec, type LineSpec, type ReviewSpec } from './spec.ts';

export class ReviewError extends Error {}

const wholeFile = 100_000;

type Log = (message: string) => void;

/** The project at every point of its story, each in a scratch folder of its own. */
interface Versions {
  before: string;
  /** With the pull request, as the player sees it. */
  proposed: string;
  /** With what the author changed after the review. */
  improved: string;
}

/**
 * Runs a review's code and returns its Recording. Throws a ReviewError that lists everything
 * wrong with it, such as a problem that no test proves.
 */
export async function recordReview(
  reviewDir: string,
  log: Log = () => {},
): Promise<ReviewRecording> {
  const spec = await readReviewSpec(reviewDir);
  const scratch = await mkdtemp(join(tmpdir(), `debuggery-${spec.id}-`));
  try {
    // Packages such as Node's types are found from the scratch folder like they are from the repo.
    await symlink(packagesDir, join(scratch, 'node_modules'));
    const stack = async (name: string, layers: string[]) => {
      const target = join(scratch, name);
      for (const layer of layers) await copyTree(join(reviewDir, layer), target);
      return target;
    };
    const versions: Versions = {
      before: await stack('before', ['before']),
      proposed: await stack('proposed', ['before', 'pull-request']),
      improved: await stack('improved', ['before', 'pull-request', 'improved']),
    };
    const problems = [
      ...(await checkVersions(spec, versions, log)),
      ...(await checkHiddenTests(spec, stack, log)),
    ];
    if (problems.length > 0) {
      throw new ReviewError(problems.map((problem) => `${spec.id}: ${problem}`).join('\n'));
    }
    return await buildRecording(spec, versions, reviewDir);
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

/** Every version has to look finished: it compiles, and its own tests pass. */
async function checkVersions(spec: ReviewSpec, versions: Versions, log: Log): Promise<string[]> {
  const { check, checksInParallel } = reviewLanguages[spec.language];
  const checks = Object.entries(versions).map(([name, folder]) => async () => {
    log(`checking the project (${name})`);
    return (await check(folder)).map((problem) => `${name}: ${problem}`);
  });
  if (checksInParallel) return (await Promise.all(checks.map((run) => run()))).flat();
  const problems: string[] = [];
  for (const run of checks) problems.push(...(await run()));
  return problems;
}

type Stack = (name: string, layers: string[]) => Promise<string>;

/** The Hidden tests fail for the reasons in review.json, and for nothing else. */
async function checkHiddenTests(spec: ReviewSpec, stack: Stack, log: Log): Promise<string[]> {
  const problems: string[] = [];
  const run = async (name: string, layers: string[]) => {
    log(`running the tests (${name})`);
    const folder = await stack(name, ['before', 'pull-request', ...layers]);
    return reviewLanguages[spec.language].runTests(folder);
  };
  const failed = (results: TestResult[]) =>
    results.filter(({ passed }) => !passed).map(({ name }) => name);

  const proposed = await run('proposed-hidden', ['hidden']);
  const expected = spec.points.flatMap(({ failingTest }) => failingTest ?? []);
  for (const name of expected.filter((name) => !failed(proposed).includes(name))) {
    problems.push(`this Hidden test should fail on the pull request: ${name}`);
  }
  for (const name of failed(proposed).filter((name) => !expected.includes(name))) {
    problems.push(`this Hidden test fails, and no point explains it: ${name}`);
  }
  for (const { id, passingTest } of spec.decoys) {
    if (!proposed.some(({ name, passed }) => passed && name === passingTest)) {
      problems.push(`no Hidden test that passes shows that "${id}" is right: ${passingTest}`);
    }
  }

  const stillFailing = failed(await run('improved-hidden', ['improved', 'hidden']));
  if (stillFailing.length > 0) {
    problems.push(`these Hidden tests fail on the improved version: ${stillFailing.join(', ')}`);
  }

  for (const { id, untestedRule } of spec.points) {
    if (untestedRule === undefined) continue;
    const layer = join('without', untestedRule);
    if (failed(await run(`without-${untestedRule}`, [layer])).length > 0) {
      problems.push(`the pull request's tests catch it when "${untestedRule}" is deleted (${id})`);
    }
    const results = failed(await run(`without-${untestedRule}-hidden`, [layer, 'hidden']));
    if (results.every((name) => expected.includes(name))) {
      problems.push(`deleting "${untestedRule}" changes nothing that a Hidden test sees (${id})`);
    }
  }
  return problems;
}

async function buildRecording(
  { points, decoys, ...text }: ReviewSpec,
  { before, proposed, improved }: Versions,
  reviewDir: string,
): Promise<ReviewRecording> {
  const diffs = await diffFiles(
    { before, after: proposed },
    await listFiles(join(reviewDir, 'pull-request')),
    wholeFile,
  );
  const files = diffs.map(({ path, lines }) => ({
    path,
    // With the whole file as context there's one place marker, at the top.
    lines: lines.filter((line) => !line.startsWith('@@')),
  }));
  const locate = (lines: LineSpec[]) => lines.flatMap((line) => locateLines(line, files));
  for (const { id, anywhereIn } of points) {
    if (anywhereIn && !files.some(({ path }) => path === anywhereIn)) {
      throw new ReviewError(`${text.id}: "${id}" names a file that isn't in the diff`);
    }
  }
  return reviewRecordingSchema.parse({
    ...text,
    version: 1,
    files,
    points: points.map(({ untestedRule, ...point }) => ({
      ...point,
      lines: locate(point.lines),
      isRuleUntested: untestedRule === undefined ? undefined : true,
    })),
    decoys: decoys.map(({ id, reply, lines }) => ({ id, reply, lines: locate(lines) })),
    improvements: await diffFiles(
      { before: proposed, after: improved },
      await listFiles(join(reviewDir, 'improved')),
    ),
  });
}

/** Finds lines by their code, so that moving code around can't leave a comment on another one. */
function locateLines(
  { file, code, isRepeated = false }: LineSpec,
  files: readonly { path: string; lines: string[] }[],
) {
  const lines = files.find(({ path }) => path === file)?.lines ?? [];
  const matches = lines.flatMap((line, index) =>
    line.slice(1).trim() === code ? [{ file, line: index + 1 }] : [],
  );
  if (isRepeated ? matches.length < 2 : matches.length !== 1) {
    const expected = isRepeated ? 'more than once' : 'once';
    throw new ReviewError(
      `The diff of ${file} should have this line ${expected}, but has it ${matches.length} times: ${code}`,
    );
  }
  return matches;
}
