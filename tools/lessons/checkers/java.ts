import { copyFile, cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { delimiter, join } from 'node:path';
import { exec, type ExecResult } from '../../levels/runners/exec.ts';
import { difference, type Checker, type Example, type ProjectExample } from '../example.ts';
import { mainClassOf, testClassesOf } from '../javaClasses.ts';

const supportDir = join(process.cwd(), 'tools/lessons/support');
const testRunner = join(supportDir, 'junit/RunTests.java');

type JavaExample = Example | ProjectExample;

const codeOf = (example: JavaExample) =>
  'files' in example ? example.files.map(({ code }) => code).join('\n') : example.code;

/** Writes the files of an example into a folder, and returns their paths. */
async function writeFiles(example: JavaExample, folder: string, header = ''): Promise<string[]> {
  await mkdir(folder, { recursive: true });
  const files =
    'files' in example
      ? example.files
      : [{ name: `${identifierFor(example)}.java`, code: example.code }];
  return Promise.all(
    files.map(async ({ name, code }) => {
      const path = join(folder, name);
      await writeFile(path, `${header}${code}\n`);
      return path;
    }),
  );
}

/**
 * Runs each example as a program of its own, or as tests when it has any. Java names the class
 * around a bare `void main()` after the file, so the file needs a name that a class could have.
 */
export const checkJava: Checker<JavaExample> = async (examples, scratchDir) => {
  let testLibraries: string | undefined;
  const mistakes: string[] = [];
  for (const example of examples) {
    const files = await writeFiles(example, join(scratchDir, example.name));
    const testClasses = testClassesOf(codeOf(example));
    let run: ExecResult;
    if (testClasses.length > 0) {
      testLibraries ??= await librariesOf(join(supportDir, 'java/pom.xml'), scratchDir);
      const outDir = join(scratchDir, `${example.name}-classes`);
      run = await runJavaTests({ files, testClasses, outDir, libraries: testLibraries });
    } else {
      run = await runJava(files.slice(-1), scratchDir);
    }
    mistakes.push(...difference(example.name, printedBy(run), example.output));
  }
  return mistakes;
};

interface TestRun {
  files: readonly string[];
  testClasses: readonly string[];
  outDir: string;
  /** The classpath with JUnit on it. */
  libraries: string;
}

async function runJavaTests({ files, testClasses, outDir, libraries }: TestRun) {
  await mkdir(outDir, { recursive: true });
  const options = { cwd: outDir };
  const args = ['-cp', libraries, '-d', outDir, testRunner, ...files];
  const build = await exec('javac', args, options);
  if (build.code !== 0) return build;
  const classpath = [outDir, libraries].join(delimiter);
  return runJava(['-cp', classpath, 'RunTests', ...testClasses], outDir);
}

/** Compiles every example in one Maven project, then runs each as an application of its own. */
export const checkSpring: Checker<JavaExample> = async (examples, scratchDir) => {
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
  await cp(join(supportDir, 'spring/callers'), join(sources, 'callers'), { recursive: true });
  for (const example of examples) {
    // A package each, because Spring picks up everything in the application's package.
    const name = identifierFor(example);
    await writeFiles(example, join(sources, name), `package ${name};\n\n`);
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
function springArgs(example: JavaExample): string[] {
  const inPackage = (className: string) => `${identifierFor(example)}.${className}`;
  const code = codeOf(example);
  const tests = testClassesOf(code);
  if (tests.length > 0) return ['RunTests', ...tests.map(inPackage)];
  const mainClass = mainClassOf(code);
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
const identifierFor = ({ name }: JavaExample) => name.replaceAll('-', '_');

const runJava = (args: string[], cwd: string) => exec('java', args, { cwd });

/** Java announces options it found in the environment, which isn't the example's output. */
const printedBy = ({ output }: ExecResult) => output.replace(/^Picked up _?JAVA_.*\n/gm, '');
