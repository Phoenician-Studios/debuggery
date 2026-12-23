/**
 * pnpm lessons:check   type-checks every lesson's examples, runs them in Node and in our
 * browser runner, and fails if either prints something other than what the lesson shows
 */
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lessonSpecSchema, parseLesson } from '../../web/src/lessons/lesson.ts';
import { runInPlace } from '../../web/src/runner/runInPlace.ts';
import { exec } from '../levels/runners/exec.ts';
import { typeErrorsIn } from './typeErrors.ts';

interface Example {
  /** The lesson and the example's place in it, such as `sorting-2`. */
  name: string;
  code: string;
  output: string;
}

const lessonsDir = join(process.cwd(), 'lessons');

async function readExamples(lessonId: string): Promise<Example[]> {
  const read = (name: string) => readFile(join(lessonsDir, lessonId, name), 'utf8');
  const { id } = lessonSpecSchema.parse(JSON.parse(await read('lesson.json')));
  if (id !== lessonId) throw new Error(`lessons/${lessonId} says its id is ${id}`);
  return parseLesson(await read('lesson.md'))
    .filter((part) => part.kind === 'example')
    .map(({ code, output }, index) => ({ name: `${lessonId}-${index + 1}`, code, output }));
}

function difference(where: string, printed: string, shown: string): string[] {
  if (printed.trimEnd() === shown.trimEnd()) return [];
  return [`${where} printed:\n${printed.trimEnd()}\n\nbut the lesson shows:\n${shown}\n`];
}

async function checkExample({ name, code, output }: Example, file: string): Promise<string[]> {
  const inNode = await exec(process.execPath, ['--no-warnings', file], { cwd: process.cwd() });
  const inRunner = await runInPlace({ files: { 'example.ts': code }, entries: ['example.ts'] });
  return [
    ...difference(`${name}, in Node,`, inNode.output, output),
    ...difference(`${name}, in the browser runner,`, inRunner.logs.join('\n'), output),
  ];
}

async function main(): Promise<void> {
  const examples = (await Promise.all((await readdir(lessonsDir)).map(readExamples))).flat();
  const scratch = await mkdtemp(join(tmpdir(), 'debuggery-lessons-'));
  const mistakes: string[] = [];
  try {
    await writeFile(join(scratch, 'package.json'), '{ "type": "module" }');
    const fileFor = ({ name }: Example) => join(scratch, `${name}.ts`);
    for (const example of examples) {
      // An empty export makes the file a module, so examples can reuse each other's names.
      await writeFile(fileFor(example), `${example.code}\nexport {};\n`);
    }
    mistakes.push(...typeErrorsIn(examples.map(fileFor)));
    // One at a time, because some examples depend on the order timers fire in.
    for (const example of examples) {
      mistakes.push(...(await checkExample(example, fileFor(example))));
    }
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }

  if (mistakes.length > 0) {
    console.error(mistakes.join('\n'));
    process.exit(1);
  }
  console.log(`All ${examples.length} examples print what their lesson shows`);
}

await main();
