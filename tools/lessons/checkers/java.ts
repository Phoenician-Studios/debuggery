import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { delimiter, join } from 'node:path';
import { exec, type ExecResult } from '../../levels/runners/exec.ts';
import { difference, type Checker, type Example } from '../example.ts';
import { mainClassOf, testClassesOf } from '../javaClasses.ts';

const supportDir = join(process.cwd(), 'tools/lessons/support');
const testRunner = join(supportDir, 'junit/RunTests.java');

/**
 * Runs each example as a program of its own, or as tests when it has any. Java names the class
 * around a bare `void main()` after the file, so the file needs a name that a class could have.
 */
export const checkJava: Checker = async (examples, scratchDir) => {
  let testLibraries: string | undefined;
  const mistakes: string[] = [];
  for (const example of examples) {
    const file = join(scratchDir, `${identifierFor(example)}.java`);
    await writeFile(file, example.code);
    let run: ExecResult;
    if (testClassesOf(example.code).length > 0) {
      testLibraries ??= await librariesOf(join(supportDir, 'java/pom.xml'), scratchDir);
      run = await runJavaTests(example, file, testLibraries, scratchDir);
    } else {
      run = await runJava([file], scratchDir);
    }
    mistakes.push(...difference(example.name, printedBy(run), example.output));
  }
  return mistakes;
};

async function runJavaTests({ code, name }: Example, file: string, libraries: string, cwd: string) {
  const outDir = join(cwd, `${name}-classes`);
  const build = await exec('javac', ['-cp', libraries, '-d', outDir, testRunner, file], { cwd });
  if (build.code !== 0) return build;
  const classpath = [outDir, libraries].join(delimiter);
  return runJava(['-cp', classpath, 'RunTests', ...testClassesOf(code)], cwd);
}

/** Compiles every example in one Maven project, then runs each as an application of its own. */
export const checkSpring: Checker = async (examples, scratchDir) => {
  const sources = join(scratchDir, 'src/main/java');
  const resources = join(scratchDir, 'src/main/resources');
  await mkdir(sources, { recursive: true });
  await mkdir(resources, { recursive: true });
  const pom = join(scratchDir, 'pom.xml');
  await copyFile(join(supportDir, 'spring/pom.xml'), pom);
  for (const file of ['application.properties', 'logback-test.xml']) {
    await copyFile(join(supportDir, 'spring', file), join(resources, file));
  }
  await copyFile(testRunner, join(sources, 'RunTests.java'));
  for (const example of examples) {
    // A package each, because Spring picks up everything in the application's package.
    const folder = join(sources, identifierFor(example));
    await mkdir(folder, { recursive: true });
    const source = `package ${identifierFor(example)};\n\n${example.code}\n`;
    await writeFile(join(folder, 'Example.java'), source);
  }

  const build = await exec('mvn', ['-B', '-q', 'compile'], { cwd: scratchDir });
  if (build.code !== 0) return [`The Spring Boot examples don't build:\n${build.output}`];

  const libraries = await librariesOf(pom, scratchDir);
  const classpath = [join(scratchDir, 'target/classes'), libraries].join(delimiter);
  const mistakes: string[] = [];
  for (const example of examples) {
    // Netty loads a native library, and Java prints a warning unless that's allowed.
    const options = ['--enable-native-access=ALL-UNNAMED', '-cp', classpath];
    const run = await runJava([...options, ...springArgs(example)], scratchDir);
    mistakes.push(...difference(example.name, printedBy(run), example.output));
  }
  return mistakes;
};

/** What to start: the tests when an example has any, and otherwise the application. */
function springArgs(example: Example): string[] {
  const inPackage = (className: string) => `${identifierFor(example)}.${className}`;
  const tests = testClassesOf(example.code);
  if (tests.length > 0) return ['RunTests', ...tests.map(inPackage)];
  const mainClass = mainClassOf(example.code);
  if (!mainClass) throw new Error(`${example.name} has neither tests nor a main method`);
  return [inPackage(mainClass)];
}

/** Downloads what a Maven project depends on, and returns it as a classpath. */
async function librariesOf(pom: string, scratchDir: string): Promise<string> {
  const file = join(scratchDir, 'classpath.txt');
  const args = ['-B', '-q', '-f', pom, 'dependency:build-classpath', `-Dmdep.outputFile=${file}`];
  const run = await exec('mvn', args, { cwd: scratchDir });
  if (run.code !== 0) throw new Error(`Maven can't get the libraries:\n${run.output}`);
  return (await readFile(file, 'utf8')).trim();
}

/** `java-streams-1` can't name a class or a package, and `java_streams_1` can. */
const identifierFor = ({ name }: Example) => name.replaceAll('-', '_');

const runJava = (args: string[], cwd: string) => exec('java', args, { cwd });

/** Java announces options it found in the environment, which isn't the example's output. */
const printedBy = ({ output }: ExecResult) => output.replace(/^Picked up _?JAVA_.*\n/gm, '');
