import { mkdtemp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reviewRecordingSchema, type ReviewRecording } from '../../web/src/reviews/recording.ts';
import { diffFiles } from '../incidents/fileDiff.ts';
import { nodeTestResults, reportingEnv } from '../incidents/nodeTestResults.ts';
import type { TestResult } from '../incidents/testResult.ts';
import { copyTree, listFiles } from '../levels/files.ts';
import { exec } from '../levels/runners/exec.ts';
import { nodeRunner } from '../levels/runners/node.ts';
import { readReviewSpec, type LineSpec, type ReviewSpec } from './spec.ts';

export class ReviewError extends Error {}

const packagesDir = fileURLToPath(new URL('../../node_modules', import.meta.url));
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
      ...(await checkVersions(versions, log)),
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

/** Every version has to look finished: it type-checks, and its own tests pass. */
async function checkVersions(versions: Versions, log: Log): Promise<string[]> {
  const check = async ([name, folder]: [string, string]) => {
    log(`checking the project (${name})`);
    const [types, tests] = await Promise.all([typecheck(folder), nodeRunner.run(folder)]);
    return [
      ...(types.code === 0 ? [] : [`${name} doesn't type-check\n${types.output}`]),
      ...(tests.passed ? [] : [`the tests of ${name} should pass\n${tests.output}`]),
    ];
  };
  return (await Promise.all(Object.entries(versions).map(check))).flat();
}

function typecheck(folder: string) {
  const options = [
    '--noEmit',
    '--strict',
    '--noUncheckedIndexedAccess',
    '--allowImportingTsExtensions',
    '--erasableSyntaxOnly',
    '--skipLibCheck',
    ...['--module', 'NodeNext', '--target', 'ES2023', '--types', 'node'],
  ];
  return listFiles(folder).then((files) =>
    exec(
      process.execPath,
      [
        join(packagesDir, 'typescript/bin/tsc'),
        ...options,
        ...files.filter((file) => file.endsWith('.ts')),
      ],
      { cwd: folder },
    ),
  );
}

type Stack = (name: string, layers: string[]) => Promise<string>;

/** The Hidden tests fail for the reasons in review.json, and for nothing else. */
async function checkHiddenTests(spec: ReviewSpec, stack: Stack, log: Log): Promise<string[]> {
  const problems: string[] = [];
  const run = async (name: string, layers: string[]) => {
    log(`running the tests (${name})`);
    const folder = await stack(name, ['before', 'pull-request', ...layers]);
    await nodeRunner.run(folder, reportingEnv(folder));
    return nodeTestResults(folder);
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
  const locate = (lines: LineSpec[]) => lines.map((line) => locateLine(line, files));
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

/** Finds a line by its code, so that moving code around can't leave a comment on another one. */
function locateLine({ file, code }: LineSpec, files: readonly { path: string; lines: string[] }[]) {
  const lines = files.find(({ path }) => path === file)?.lines ?? [];
  const matches = lines.flatMap((line, index) =>
    line.slice(1).trim() === code ? [index + 1] : [],
  );
  const [line] = matches;
  if (!line || matches.length > 1) {
    throw new ReviewError(
      `The diff of ${file} should have this line once, but has it ${matches.length} times: ${code}`,
    );
  }
  return { file, line };
}
