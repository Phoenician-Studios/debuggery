/**
 * pnpm lessons:check          runs every lesson's examples and fails if one prints something
 *                             other than what the lesson shows
 * pnpm lessons:check react    checks only that track
 *
 * The Java and Spring Boot examples need JDK 27 and Maven, and the Python ones need
 * Python 3.15. The ones about the browser need Chromium: `pnpm test:browser:setup`. The database ones need PostgreSQL 19, at LESSONS_DATABASE_URL or on localhost.
 */
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { trackIds, trackIdSchema, type TrackId } from '../../web/src/lessons/trackIds.ts';
import { findTrack } from '../../web/src/lessons/tracks.ts';
import { checkBrowser } from './checkers/browser.ts';
import { checkJava, checkSpring } from './checkers/java.ts';
import { checkJavaScript } from './checkers/javascript.ts';
import { checkPython } from './checkers/python.ts';
import { checkAngular, checkReact } from './checkers/rendered.ts';
import { checkSql } from './checkers/sql.ts';
import type { AnyExample, Checker, Example } from './example.ts';
import { examplesIn } from './examplesIn.ts';
import { readLesson } from './readLesson.ts';

const isOneFile = (example: AnyExample): example is Example => 'code' in example;

/** The checker of a track whose examples each fit in one block. */
function oneFile(check: Checker): Checker<AnyExample> {
  return (examples, scratchDir) => {
    const project = examples.find((example) => !isOneFile(example));
    if (project) throw new Error(`${project.name} has several files, which its track can't run`);
    return check(examples.filter(isOneFile), scratchDir);
  };
}

const checkers: Record<TrackId, Checker<AnyExample>> = {
  javascript: oneFile(checkJavaScript),
  browser: checkBrowser,
  debugging: oneFile(checkJavaScript),
  math: oneFile(checkJavaScript),
  'system-design': oneFile(checkJavaScript),
  java: checkJava,
  python: oneFile(checkPython),
  spring: checkSpring,
  react: checkReact,
  angular: checkAngular,
  databases: oneFile(checkSql),
};

const lessonsDir = join(process.cwd(), 'lessons');

function readExamples(lessonId: string): { track: TrackId; examples: AnyExample[] } {
  const { lesson, text } = readLesson(join(lessonsDir, lessonId));
  const { id, track } = lesson;
  if (id !== lessonId) throw new Error(`lessons/${lessonId} says its id is ${id}`);
  return { track, examples: examplesIn(text, lessonId, findTrack(track)) };
}

async function checkTrack(track: TrackId, examples: readonly AnyExample[]): Promise<string[]> {
  const scratchDir = await mkdtemp(join(tmpdir(), `debuggery-lessons-${track}-`));
  try {
    return await checkers[track](examples, scratchDir);
  } finally {
    await rm(scratchDir, { recursive: true, force: true });
  }
}

async function main(wanted: readonly TrackId[]): Promise<void> {
  const folders = (await readdir(lessonsDir)).filter((name) => name !== 'shared');
  const lessons = folders.map(readExamples);
  for (const track of wanted) {
    const examples = lessons.filter((lesson) => lesson.track === track).flatMap((l) => l.examples);
    const mistakes = await checkTrack(track, examples);
    if (mistakes.length > 0) {
      console.error(mistakes.join('\n'));
      process.exitCode = 1;
    } else {
      console.log(`${findTrack(track).name}: all ${examples.length} examples print what they show`);
    }
  }
}

const args = process.argv.slice(2).map((arg) => trackIdSchema.parse(arg));
await main(args.length > 0 ? args : trackIds);
