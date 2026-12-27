import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { delimiter, join } from 'node:path';
import type { OtherLanguage } from '../../../web/src/problems/otherLanguages.ts';
import { librariesForTests, printedBy, runJava, testRunner } from '../../lessons/jvm.ts';
import { exec } from '../../levels/runners/exec.ts';

/** A Problem's solution in one language, with its tests. */
export interface SolutionFolder {
  problemId: string;
  path: string;
}

/** Runs the tests of every solution in one language, and returns what each Problem's printed. */
type RunTests = (
  folders: readonly SolutionFolder[],
  scratchDir: string,
) => Promise<Map<string, string>>;

/** Compiles everything at once, because starting the compiler takes longer than its work. */
const runJavaTests: RunTests = async (folders, scratchDir) => {
  const libraries = await librariesForTests(scratchDir);
  const files = await Promise.all(folders.map((folder) => writeAsPackage(folder, scratchDir)));
  const classes = join(scratchDir, 'classes');
  await mkdir(classes);
  const options = ['-Xlint:all', '-Werror', '-cp', libraries, '-d', classes];
  const build = await exec('javac', [...options, testRunner, ...files.flat()], { cwd: scratchDir });
  if (build.code !== 0) throw new Error(`The Java solutions don't compile:\n${printedBy(build)}`);

  const printed = new Map<string, string>();
  for (const { problemId } of folders) {
    const testClass = `${packageOf(problemId)}.SolutionTest`;
    const classpath = [classes, libraries].join(delimiter);
    const run = await runJava(['-cp', classpath, 'RunTests', testClass], scratchDir);
    printed.set(problemId, printedBy(run));
  }
  return printed;
};

/** Every Problem has a class called Solution, so each one needs a package of its own. */
async function writeAsPackage({ problemId, path }: SolutionFolder, scratchDir: string) {
  const folder = join(scratchDir, packageOf(problemId));
  await mkdir(folder);
  return Promise.all(
    ['Solution.java', 'SolutionTest.java'].map(async (name) => {
      const file = join(folder, name);
      const code = await readFile(join(path, name), 'utf8');
      await writeFile(file, `package ${packageOf(problemId)};\n\n${code}`);
      return file;
    }),
  );
}

const packageOf = (problemId: string) => problemId.replaceAll('-', '_');

const pythonTestRunner = join(import.meta.dirname, 'run_tests.py');

const runPythonTests: RunTests = async (folders, scratchDir) => {
  const printed = new Map<string, string>();
  for (const { problemId, path } of folders) {
    // A copy, so Python doesn't leave its compiled files in the repo.
    const folder = join(scratchDir, problemId);
    await cp(path, folder, { recursive: true });
    const { output } = await exec('python3', [pythonTestRunner], { cwd: folder });
    printed.set(problemId, output);
  }
  return printed;
};

export const runTests: Record<OtherLanguage, RunTests> = {
  java: runJavaTests,
  python: runPythonTests,
};
