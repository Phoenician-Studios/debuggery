/**
 * pnpm workbench list                   the Levels and Rounds you can practise
 * pnpm workbench start <id> [--fresh]   copy a Level or Round into .workbench/<id>/project and start the clock
 * pnpm workbench check <id>             run your attempt against the Visible and Hidden tests
 * pnpm workbench reveal <id>            give up and see the reference fix or solution
 */
import { existsSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runnerFor } from '../levels/runners/index.ts';
import { usesReact } from '../levels/runners/react.ts';
import type { LevelSpec } from '../levels/spec.ts';
import { readSpec } from '../levels/verify.ts';
import { checkAttempt } from './checkAttempt.ts';
import { referenceFixDiff } from './referenceFix.ts';
import { checkRound, describeRoundForList, revealRound, startRound } from './rounds.ts';
import { readSession, sessionFolders, SessionError, startSession } from './session.ts';
import { describeAttempt } from './verdict.ts';

const levelsDir = join(process.cwd(), 'levels');
const roundsDir = join(process.cwd(), 'rounds');
const workbenchDir = join(process.cwd(), '.workbench');
const roundPlaces = { roundsDir, workbenchDir };

function isRound(id: string): boolean {
  return existsSync(join(roundsDir, id, 'round.json'));
}

const testCommands: Record<LevelSpec['language'], string> = {
  java: 'mvn test',
  javascript: 'node --test',
  typescript: 'node --test',
  python: 'python3 -m unittest',
};

async function testCommand(language: LevelSpec['language'], projectDir: string): Promise<string> {
  return (await usesReact(projectDir)) ? 'npm test' : testCommands[language];
}

async function list(): Promise<void> {
  const entries = await readdir(levelsDir, { withFileTypes: true });
  for (const entry of entries.filter((each) => each.isDirectory())) {
    const spec = await readSpec(join(levelsDir, entry.name));
    console.log(`${spec.id.padEnd(28)} ${spec.stack} · ${spec.difficulty}`);
  }
  if (!existsSync(roundsDir)) return;
  const rounds = await readdir(roundsDir, { withFileTypes: true });
  for (const entry of rounds.filter((each) => each.isDirectory())) {
    console.log(await describeRoundForList(join(roundsDir, entry.name)));
  }
}

async function start(levelId: string, fresh: boolean): Promise<void> {
  const levelDir = join(levelsDir, levelId);
  const spec = await readSpec(levelDir);
  const folders = await startSession({
    sourceDir: levelDir,
    id: levelId,
    workbenchDir,
    fresh,
    now: new Date(),
  });
  console.log(`\n${spec.title}\n\n${spec.bugReport}\n`);
  console.log(`Your copy of the project is in ${folders.attempt}`);
  console.log(`Run its tests there with: ${await testCommand(spec.language, folders.attempt)}`);
  console.log(
    'Find the bug, fix it, and add a regression test in a new test file that fails without your fix.',
  );
  console.log(`When you're done: pnpm workbench check ${levelId}. The clock is running.\n`);
}

async function check(levelId: string): Promise<void> {
  const levelDir = join(levelsDir, levelId);
  const spec = await readSpec(levelDir);
  const folders = sessionFolders(workbenchDir, levelId);
  const session = await readSession(folders);
  const elapsedMs = Date.now() - Date.parse(session.startedAt);

  console.log('Running your attempt with the Hidden tests…');
  const report = await checkAttempt({
    folders,
    hiddenTestsDir: join(levelDir, 'hidden'),
    runner: runnerFor(spec.language),
  });
  if (!report.passesAllTests) console.log(`\n${report.testOutput.trim()}\n`);
  for (const line of describeAttempt(report, elapsedMs)) console.log(line);

  if (report.passesAllTests) await printDebrief(levelDir, spec, folders.original);
  else console.log(`\nStuck? pnpm workbench reveal ${levelId} shows the reference fix.`);
  process.exitCode = report.passesAllTests ? 0 : 1;
}

async function reveal(levelId: string): Promise<void> {
  const levelDir = join(levelsDir, levelId);
  const folders = sessionFolders(workbenchDir, levelId);
  await readSession(folders);
  await printDebrief(levelDir, await readSpec(levelDir), folders.original);
}

/** The reference fix and the notes, so the player can compare their judgement with it. */
async function printDebrief(levelDir: string, spec: LevelSpec, originalDir: string) {
  console.log('\nThe reference fix:\n');
  console.log(await referenceFixDiff({ levelDir, spec, originalDir }));
  console.log(`What went wrong: ${spec.explanation}\n`);
  console.log(`The habit to keep: ${spec.bestPractice}\n`);
}

async function main(): Promise<void> {
  const [command, levelId, ...flags] = process.argv.slice(2);
  if (command === 'list') return list();
  if (!levelId || !['start', 'check', 'reveal'].includes(command ?? '')) {
    console.error('Usage: pnpm workbench list | start <id> [--fresh] | check <id> | reveal <id>');
    process.exitCode = 2;
    return;
  }
  const fresh = flags.includes('--fresh');
  if (isRound(levelId)) {
    if (command === 'start') return startRound(roundPlaces, levelId, fresh);
    if (command === 'check') return checkRound(roundPlaces, levelId);
    return revealRound(roundPlaces, levelId);
  }
  if (command === 'start') return start(levelId, fresh);
  if (command === 'check') return check(levelId);
  return reveal(levelId);
}

try {
  await main();
} catch (error) {
  if (!(error instanceof SessionError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
