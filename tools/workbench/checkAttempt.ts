import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { copyFiles, copyTree, listFiles } from '../levels/files.ts';
import { RunnerError, type Runner, type RunResult } from '../levels/runners/types.ts';
import { findChangedFiles } from './changedFiles.ts';
import type { SessionFolders } from './session.ts';
import { isTestCode } from './testFiles.ts';

/** Whether the player's own tests fail on the original buggy code, as a regression test should. */
export type RegressionTestStatus =
  | 'catches-the-bug'
  | 'misses-the-bug'
  | 'no-new-tests'
  | 'only-edited-existing-tests'
  | 'does-not-compile-against-original';

export interface AttemptReport {
  /** The attempt with the Hidden tests added: does every test pass? */
  passesAllTests: boolean;
  /** Output from that run, worth showing when it fails. */
  testOutput: string;
  regressionTest: RegressionTestStatus;
  changedSourceFiles: string[];
  addedTestFiles: string[];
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
  const changed = await findChangedFiles(folders.original, folders.attempt);
  const changedTestFiles = changed.filter(isTestCode);
  const addedTestFiles = changedTestFiles.filter(
    (path) => !existsSync(join(folders.original, path)),
  );
  const changedSourceFiles = changed.filter((path) => !isTestCode(path));

  const scratch = await mkdtemp(join(tmpdir(), 'debuggery-workbench-'));
  try {
    const fullRun = await runWithHiddenTests(folders.attempt, hiddenTestsDir, runner, scratch);
    let regressionTest: RegressionTestStatus;
    if (changedTestFiles.length === 0) regressionTest = 'no-new-tests';
    else if (addedTestFiles.length === 0) regressionTest = 'only-edited-existing-tests';
    else {
      regressionTest = await replayNewTestsOnOriginal(
        { originalDir: folders.original, attemptDir: folders.attempt, addedTestFiles },
        runner,
        scratch,
      );
    }
    return {
      passesAllTests: fullRun.passed,
      testOutput: fullRun.output,
      regressionTest,
      changedSourceFiles,
      addedTestFiles,
    };
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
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
  addedTestFiles: string[];
}

/**
 * Runs only the player's new test files against the untouched buggy code. The Level's own
 * Visible test is left out, because it fails there anyway and would hide the answer. A real
 * regression test fails on the buggy code; if the new tests all pass, they miss the bug.
 */
async function replayNewTestsOnOriginal(
  { originalDir, attemptDir, addedTestFiles }: ReplayInput,
  runner: Runner,
  scratch: string,
): Promise<RegressionTestStatus> {
  const runDir = join(scratch, 'new-tests-on-original');
  const originalWithoutTests = (await listFiles(originalDir)).filter((path) => !isTestCode(path));
  await copyFiles(originalDir, runDir, originalWithoutTests);
  await copyFiles(attemptDir, runDir, addedTestFiles);
  try {
    const result = await runner.run(runDir);
    return result.passed ? 'misses-the-bug' : 'catches-the-bug';
  } catch (error) {
    if (error instanceof RunnerError) return 'does-not-compile-against-original';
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
