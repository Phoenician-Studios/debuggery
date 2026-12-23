import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { delimiter, join } from 'node:path';
import { exec, type ExecResult } from '../../levels/runners/exec.ts';
import { difference, type Checker, type Example } from '../example.ts';

/**
 * Runs each example as a program of its own. Java names the class around a bare `void main()`
 * after the file, so the file needs a name that a class could have.
 */
export const checkJava: Checker = async (examples, scratchDir) => {
  const mistakes: string[] = [];
  for (const example of examples) {
    const file = join(scratchDir, `${identifierFor(example)}.java`);
    await writeFile(file, example.code);
    const run = await runJava([file], scratchDir);
    mistakes.push(...difference(example.name, printedBy(run), example.output));
  }
  return mistakes;
};

const supportDir = join(process.cwd(), 'tools/lessons/support/spring');

/** Compiles every example in one Maven project, then starts each as an application of its own. */
export const checkSpring: Checker = async (examples, scratchDir) => {
  const resources = join(scratchDir, 'src/main/resources');
  await mkdir(resources, { recursive: true });
  await copyFile(join(supportDir, 'pom.xml'), join(scratchDir, 'pom.xml'));
  await copyFile(join(supportDir, 'application.properties'), join(resources, 'application.properties')); // prettier-ignore
  for (const example of examples) {
    // A package each, because Spring picks up everything in the application's package.
    const folder = join(scratchDir, 'src/main/java', identifierFor(example));
    await mkdir(folder, { recursive: true });
    const source = `package ${identifierFor(example)};\n\n${example.code}\n`;
    await writeFile(join(folder, 'Example.java'), source);
  }

  const build = await exec(
    'mvn',
    ['-B', '-q', 'compile', 'dependency:build-classpath', '-Dmdep.outputFile=classpath.txt'],
    { cwd: scratchDir },
  );
  if (build.code !== 0) return [`The Spring Boot examples don't build:\n${build.output}`];

  const libraries = (await readFile(join(scratchDir, 'classpath.txt'), 'utf8')).trim();
  const classpath = [join(scratchDir, 'target/classes'), libraries].join(delimiter);
  const mistakes: string[] = [];
  for (const example of examples) {
    const args = ['-cp', classpath, `${identifierFor(example)}.${mainClassOf(example)}`];
    const run = await runJava(args, scratchDir);
    mistakes.push(...difference(example.name, printedBy(run), example.output));
  }
  return mistakes;
};

/** `java-streams-1` can't name a class or a package, and `java_streams_1` can. */
const identifierFor = ({ name }: Example) => name.replaceAll('-', '_');

function mainClassOf({ name, code }: Example): string {
  const [, mainClass] = /@SpringBootApplication\s(?:@\w+\s)*class (\w+)/.exec(code) ?? [];
  if (!mainClass) throw new Error(`${name} has no @SpringBootApplication class`);
  return mainClass;
}

const runJava = (args: string[], cwd: string) => exec('java', args, { cwd });

/** Java announces options it found in the environment, which isn't the example's output. */
const printedBy = ({ output }: ExecResult) => output.replace(/^Picked up _?JAVA_.*\n/gm, '');
