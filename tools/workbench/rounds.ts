import { join } from 'node:path';
import { runnerFor } from '../levels/runners/index.ts';
import { runTasks } from '../rounds/runTasks.ts';
import { readRoundSpec, type RoundSpec } from '../rounds/spec.ts';
import { checkAttempt } from './checkAttempt.ts';
import { diffOverlay } from './referenceFix.ts';
import { describeFailedTask, describeRoundCheck } from './roundVerdict.ts';
import { readSession, sessionFolders, startSession } from './session.ts';

/** Where Rounds and Workbench sessions live, so the commands can be tested away from the repo. */
export interface RoundPlaces {
  roundsDir: string;
  workbenchDir: string;
}

export async function startRound(places: RoundPlaces, id: string, fresh: boolean): Promise<void> {
  const roundDir = join(places.roundsDir, id);
  const spec = await readRoundSpec(roundDir);
  const folders = await startSession({
    sourceDir: roundDir,
    id,
    workbenchDir: places.workbenchDir,
    fresh,
    now: new Date(),
  });
  console.log(`\n${spec.title}: ${spec.tasks.length} tasks, about ${spec.minutes} minutes.\n`);
  console.log(`Your copy of the app is in ${folders.attempt}`);
  console.log(`Start with ${join(folders.attempt, 'BRIEF.md')}. Run the tests with: node --test`);
  console.log(`When you're done, or want to see where you are: pnpm workbench check ${id}`);
  console.log('The clock is running.\n');
}

export async function checkRound(places: RoundPlaces, id: string): Promise<void> {
  const roundDir = join(places.roundsDir, id);
  const spec = await readRoundSpec(roundDir);
  const folders = sessionFolders(places.workbenchDir, id);
  const session = await readSession(folders);
  const elapsedMs = Date.now() - Date.parse(session.startedAt);
  const runner = runnerFor(spec.language);

  console.log('Running your attempt with the Hidden tests…\n');
  const tasks = await runTasks({ spec, roundDir, layers: [folders.attempt], runner });
  const report = await checkAttempt({ folders, hiddenTestsDir: join(roundDir, 'hidden'), runner });
  for (const line of describeRoundCheck({
    spec,
    tasks,
    newTests: report.regressionTest,
    elapsedMs,
  })) {
    console.log(line);
  }

  const allDone = tasks.every((task) => task.passed);
  if (allDone) {
    await printDebrief(spec, roundDir, folders.original);
  } else {
    for (const task of tasks.filter((each) => !each.passed)) {
      const title = spec.tasks.find((each) => each.id === task.taskId)?.title ?? task.taskId;
      console.log(`\nStill failing for "${title}":`);
      for (const line of describeFailedTask(task.output)) console.log(line);
    }
    console.log(`\nStuck? pnpm workbench reveal ${id} shows the reference solution.`);
  }
  process.exitCode = allDone ? 0 : 1;
}

export async function revealRound(places: RoundPlaces, id: string): Promise<void> {
  const roundDir = join(places.roundsDir, id);
  const folders = sessionFolders(places.workbenchDir, id);
  await readSession(folders);
  await printDebrief(await readRoundSpec(roundDir), roundDir, folders.original);
}

/** The reference solution and a note on each task, to compare with what the player did. */
async function printDebrief(spec: RoundSpec, roundDir: string, originalDir: string) {
  console.log('\nThe reference solution:\n');
  console.log(await diffOverlay(originalDir, join(roundDir, 'solution')));
  for (const task of spec.tasks) {
    console.log(`${task.title}\n${task.debrief}\n`);
  }
}

/** The one-line summary pnpm workbench list shows for a Round. */
export async function describeRoundForList(roundDir: string): Promise<string> {
  const spec = await readRoundSpec(roundDir);
  return `${spec.id.padEnd(28)} Round · ${spec.stack} · ${spec.tasks.length} tasks · ${spec.minutes} min`;
}
