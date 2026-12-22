import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { copyFiles, copyTree, listFiles } from '../levels/files.ts';
import { RunnerError, type Runner, type RunResult } from '../levels/runners/types.ts';
import { findChangedFiles } from './changedFiles.ts';
import type { SessionFolders } from './session.ts';
import { isInTestTree, isTestCode } from './testFiles.ts';

/** Whether the player's own tests fail on the original buggy code, as a regression test should. */
export type RegressionTestStatus =
  | 'catches-the-bug'
  | 'misses-the-bug'
  | 'no-new-tests'
  | 'only-edited-existing-tests'
  | 'uses-api-missing-from-original';

export interface AttemptReport {
  /** The attempt with the Hidden tests added: does every test pass? */
  passesAllTests: boolean;
  /** Output from that run, worth showing when it fails. */
  testOutput: string;
  regressionTest: RegressionTestStatus;
  changedSourceFiles: string[];
  addedTestFiles: string[];
}

/** The player's changes, sorted by what they are. */
interface ChangeSet {
  /** Edits to the program itself. */
  sourceFiles: string[];
  /** New test code files, which are what the regression check replays. */
  addedTestFiles: string[];
  /** Edits to test code that already existed, such as the Visible test. */
  editedTestFiles: string[];
  /** New or edited fixtures and resources that the tests read. */
  testSupportFiles: string[];
}

export interface CheckInput {
  folders: SessionFolders;
  /** The Level's hidden/ folder. */
  hiddenTestsDir: string;
  runner: Runner;
}

export async function checkAttempt({
  folders,
  hiddenTestsDir,
  runner,
}: CheckInput): Promise<AttemptReport> {
  const changes = sortChanges(
    await findChangedFiles(folders.original, folders.attempt),
    folders.original,
  );

  const scratch = await mkdtemp(join(tmpdir(), 'debuggery-workbench-'));
  try {
    const fullRun = await runWithHiddenTests(folders.attempt, hiddenTestsDir, runner, scratch);
    let regressionTest: RegressionTestStatus;
    if (changes.addedTestFiles.length > 0) {
      regressionTest = await replayNewTestsOnOriginal(
        { originalDir: folders.original, attemptDir: folders.attempt, changes },
        runner,
        scratch,
      );
    } else if (changes.editedTestFiles.length > 0) {
      regressionTest = 'only-edited-existing-tests';
    } else {
      regressionTest = 'no-new-tests';
    }
    return {
      passesAllTests: fullRun.passed,
      testOutput: fullRun.output,
      regressionTest,
      changedSourceFiles: changes.sourceFiles,
      addedTestFiles: changes.addedTestFiles,
    };
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

function sortChanges(changedFiles: string[], originalDir: string): ChangeSet {
  const isNew = (path: string) => !existsSync(join(originalDir, path));
  const testCode = changedFiles.filter(isTestCode);
  return {
    sourceFiles: changedFiles.filter((path) => !isInTestTree(path)),
    addedTestFiles: testCode.filter(isNew),
    editedTestFiles: testCode.filter((path) => !isNew(path)),
    testSupportFiles: changedFiles.filter((path) => isInTestTree(path) && !isTestCode(path)),
  };
}

async function runWithHiddenTests(
  attemptDir: string,
  hiddenTestsDir: string,
  runner: Runner,
  scratch: string,
): Promise<RunResult> {
  const runDir = join(scratch, 'with-hidden-tests');
  await copyTree(attemptDir, runDir);
  if (existsSync(hiddenTestsDir)) await copyTree(hiddenTestsDir, runDir);
  return runReportingBuildErrors(runner, runDir);
}

interface ReplayInput {
  originalDir: string;
  attemptDir: string;
  changes: ChangeSet;
}

/**
 * Runs only the player's new test files, with any fixtures they added, against the untouched
 * buggy code. The Level's own Visible test is left out, because it fails there anyway and
 * would hide the answer. A real regression test fails on the buggy code; if the new tests
 * all pass, they miss the bug.
 */
async function replayNewTestsOnOriginal(
  { originalDir, attemptDir, changes }: ReplayInput,
  runner: Runner,
  scratch: string,
): Promise<RegressionTestStatus> {
  const runDir = join(scratch, 'new-tests-on-original');
  const originalWithoutTests = (await listFiles(originalDir)).filter((path) => !isTestCode(path));
  await copyFiles(originalDir, runDir, originalWithoutTests);
  await copyFiles(attemptDir, runDir, [...changes.addedTestFiles, ...changes.testSupportFiles]);
  try {
    const result = await runner.run(runDir);
    if (result.passed) return 'misses-the-bug';
    // Failing because a function the fix added isn't there proves nothing about the bug.
    return runner.failedOnMissingApi(result.output)
      ? 'uses-api-missing-from-original'
      : 'catches-the-bug';
  } catch (error) {
    if (error instanceof RunnerError) return 'uses-api-missing-from-original';
    throw error;
  }
}

/** A build error in the player's code is a failed attempt, not a crash of the tool. */
async function runReportingBuildErrors(runner: Runner, projectDir: string): Promise<RunResult> {
  try {
    return await runner.run(projectDir);
  } catch (error) {
    if (error instanceof RunnerError) return { passed: false, output: error.message };
    throw error;
  }
}
