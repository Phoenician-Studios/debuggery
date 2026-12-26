import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { copyTree, listFiles } from '../levels/files.ts';
import { runnerFor } from '../levels/runners/index.ts';
import type { Runner } from '../levels/runners/types.ts';
import { runTasks } from './runTasks.ts';
import { hiddenTestPath, readRoundSpec, type RoundSpec } from './spec.ts';

/**
 * Checks that a Round works as designed, and returns every problem it finds:
 * the shipped tests pass (a Round starts from a green suite that misses the bugs),
 * every task's Hidden tests fail on the shipped code and pass with the solution,
 * and every near-miss loads and still fails its task.
 */
export async function verifyRound(
  roundDir: string,
  log: (message: string) => void = () => {},
): Promise<string[]> {
  const spec = await readRoundSpec(roundDir);
  const runner = runnerFor(spec.language);
  const project = join(roundDir, 'project');
  const solution = join(roundDir, 'solution');
  const problems = await checkFiles(spec, roundDir);
  if (problems.length > 0) return problems;

  log(`${spec.id}: running the shipped tests`);
  const shipped = await runFolders([project], runner);
  if (!shipped.passed)
    problems.push(`${spec.id}: the shipped tests should pass\n${shipped.output}`);

  log(`${spec.id}: running each task on the shipped code`);
  for (const result of await runTasks({ spec, roundDir, layers: [project], runner })) {
    if (result.passed) {
      problems.push(`${spec.id}: task ${result.taskId} already passes before anything is fixed`);
    }
  }

  log(`${spec.id}: running each task with the solution`);
  for (const result of await runTasks({ spec, roundDir, layers: [project, solution], runner })) {
    if (!result.passed) {
      problems.push(`${spec.id}: task ${result.taskId} fails with the solution\n${result.output}`);
    }
  }

  for (const nearMiss of spec.nearMisses) {
    log(`${spec.id}: trying near-miss ${nearMiss.id}`);
    const layers = [project, solution, join(roundDir, 'near-misses', nearMiss.id)];
    const results = await runTasks({ spec, roundDir, layers, runner });
    const result = results.find(({ taskId }) => taskId === nearMiss.task);
    if (result?.passed) {
      problems.push(`${spec.id}: near-miss ${nearMiss.id} passes task ${nearMiss.task}`);
    } else if (!result?.loaded) {
      problems.push(
        `${spec.id}: near-miss ${nearMiss.id} doesn't load, so it proves nothing about task ${nearMiss.task}\n${result?.output}`,
      );
    }
  }
  return problems;
}

/** Problems with the Round's files that would make running it pointless. */
async function checkFiles(spec: RoundSpec, roundDir: string): Promise<string[]> {
  const problems: string[] = [];
  if (!existsSync(join(roundDir, 'project', 'BRIEF.md'))) {
    problems.push(`${spec.id}: project/BRIEF.md is missing`);
  }
  const expected = spec.tasks.map((task) => hiddenTestPath(spec, task.id));
  const hiddenFiles = await listFiles(join(roundDir, 'hidden'));
  for (const path of expected.filter((each) => !hiddenFiles.includes(each))) {
    problems.push(`${spec.id}: hidden/${path} is missing`);
  }
  for (const path of hiddenFiles.filter((each) => !expected.includes(each))) {
    problems.push(`${spec.id}: hidden/${path} doesn't belong to any task`);
  }
  for (const nearMiss of spec.nearMisses) {
    if (!existsSync(join(roundDir, 'near-misses', nearMiss.id))) {
      problems.push(`${spec.id}: near-misses/${nearMiss.id} is missing`);
    }
  }
  return problems;
}

async function runFolders(layers: string[], runner: Runner) {
  const scratch = await mkdtemp(join(tmpdir(), 'debuggery-round-'));
  try {
    for (const layer of layers) await copyTree(layer, scratch);
    return await runner.run(scratch);
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}
