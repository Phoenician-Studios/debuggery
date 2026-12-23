import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { copyFiles, copyTree } from '../levels/files.ts';
import { RunnerError, type Runner, type RunResult } from '../levels/runners/types.ts';
import { hiddenTestPath, type RoundSpec } from './spec.ts';

export interface TaskResult {
  taskId: string;
  passed: boolean;
  output: string;
}

export interface TaskRunInput {
  spec: RoundSpec;
  roundDir: string;
  /** Folders copied in order, later ones overwriting earlier ones, to make the code under test. */
  layers: string[];
  runner: Runner;
}

/**
 * Runs each task's Hidden tests on their own against the code built from the layers,
 * so a result says which tasks are done rather than only whether everything passes.
 * The project's own tests run alongside each task's, so breaking them counts against it.
 */
export async function runTasks({
  spec,
  roundDir,
  layers,
  runner,
}: TaskRunInput): Promise<TaskResult[]> {
  const results: TaskResult[] = [];
  for (const task of spec.tasks) {
    const scratch = await mkdtemp(join(tmpdir(), `debuggery-${spec.id}-${task.id}-`));
    try {
      for (const layer of layers) await copyTree(layer, scratch);
      await copyFiles(join(roundDir, 'hidden'), scratch, [hiddenTestPath(spec, task.id)]);
      const { passed, output } = await runReportingBuildErrors(runner, scratch);
      results.push({ taskId: task.id, passed, output });
    } finally {
      await rm(scratch, { recursive: true, force: true });
    }
  }
  return results;
}

/** Code that doesn't load fails every task; it isn't a crash of the tool. */
async function runReportingBuildErrors(runner: Runner, projectDir: string): Promise<RunResult> {
  try {
    return await runner.run(projectDir);
  } catch (error) {
    if (error instanceof RunnerError) return { passed: false, output: error.message };
    throw error;
  }
}
