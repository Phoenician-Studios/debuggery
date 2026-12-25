/**
 * pnpm lessons:check          runs every lesson's examples and fails if one prints something
 *                             other than what the lesson shows
 * pnpm lessons:check react    checks only that track
 *
 * The Java and Spring Boot examples need JDK 27 and Maven, and the Python ones need
 * Python 3.15. The ones about the browser need Chromium: `pnpm test:browser:setup`. The database ones need PostgreSQL 19, at LESSONS_DATABASE_URL or on localhost.
 */
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseLesson, type LessonPart } from '../../web/src/lessons/lesson.ts';
import { lessonSpecSchema } from '../../web/src/lessons/lessonSpec.ts';
import { findTrack, trackIds, trackIdSchema, type TrackId } from '../../web/src/lessons/tracks.ts';
import { checkBrowser } from './checkers/browser.ts';
import { checkJava, checkSpring } from './checkers/java.ts';
import { checkJavaScript } from './checkers/javascript.ts';
import { checkPython } from './checkers/python.ts';
import { checkAngular, checkReact } from './checkers/rendered.ts';
import { checkSql } from './checkers/sql.ts';
import type { Checker, Example, ProjectExample } from './example.ts';

type AnyExample = Example | ProjectExample;

const checkers: Record<Exclude<TrackId, 'java' | 'spring'>, Checker> = {
  javascript: checkJavaScript,
  browser: checkBrowser,
  debugging: checkJavaScript,
  math: checkJavaScript,
  'system-design': checkJavaScript,
  python: checkPython,
  react: checkReact,
  angular: checkAngular,
  databases: checkSql,
};

const isExample = (example: AnyExample): example is Example => 'code' in example;

function runChecker(track: TrackId, examples: readonly AnyExample[], scratchDir: string) {
  if (track === 'java') return checkJava(examples, scratchDir);
  if (track === 'spring') return checkSpring(examples, scratchDir);
  const project = examples.find((example) => !isExample(example));
  if (project) throw new Error(`${project.name} has several files, which only Java examples can`);
  return checkers[track](examples.filter(isExample), scratchDir);
}

const lessonsDir = join(process.cwd(), 'lessons');

function exampleOf(part: Extract<LessonPart, { kind: 'example' | 'project' }>, name: string) {
  const { output } = part;
  if (part.kind === 'example') return { name, code: part.code, output };
  const files = part.files.map((file) => ({ name: file.name, code: file.code }));
  if (part.hidden !== undefined) files.push({ name: 'Hidden.java', code: part.hidden });
  return { name, files, output };
}

async function readLesson(lessonId: string): Promise<{ track: TrackId; examples: AnyExample[] }> {
  const read = (name: string) => readFile(join(lessonsDir, lessonId, name), 'utf8');
  const { id, track } = lessonSpecSchema.parse(JSON.parse(await read('lesson.json')));
  if (id !== lessonId) throw new Error(`lessons/${lessonId} says its id is ${id}`);
  const examples = parseLesson(await read('lesson.md'), findTrack(track))
    .filter((part) => part.kind === 'example' || part.kind === 'project')
    .map((part, index) => exampleOf(part, `${lessonId}-${index + 1}`));
  return { track, examples };
}

async function checkTrack(track: TrackId, examples: readonly AnyExample[]): Promise<string[]> {
  const scratchDir = await mkdtemp(join(tmpdir(), `debuggery-lessons-${track}-`));
  try {
    return await runChecker(track, examples, scratchDir);
  } finally {
    await rm(scratchDir, { recursive: true, force: true });
  }
}

async function main(wanted: readonly TrackId[]): Promise<void> {
  const lessons = await Promise.all((await readdir(lessonsDir)).map(readLesson));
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
