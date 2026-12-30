import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { exec, type ExecOptions, type ExecResult } from '../levels/runners/exec.ts';

export const supportDir = join(process.cwd(), 'tools/lessons/support');

/** A program that runs the JUnit classes it's given and prints a line for each test. */
export const testRunner = join(supportDir, 'junit/RunTests.java');

/** Names the encoding, because Java goes by the computer's, which may not have a ✓. */
export const runJava = (args: string[], cwd: string, options: Omit<ExecOptions, 'cwd'> = {}) =>
  exec('java', ['-Dstdout.encoding=UTF-8', ...args], { ...options, cwd });

/** Java announces options it found in the environment, which isn't what the program printed. */
export const printedBy = ({ output }: ExecResult) => output.replace(/^Picked up _?JAVA_.*\n/gm, '');

/** The classpath with JUnit on it. */
export const librariesForTests = (scratchDir: string) =>
  librariesOf(join(supportDir, 'java/pom.xml'), scratchDir);

/** Downloads what a Maven project depends on, and returns it as a classpath. */
export async function librariesOf(pom: string, scratchDir: string): Promise<string> {
  const file = join(scratchDir, 'classpath.txt');
  const args = ['-B', '-q', '-f', pom, 'dependency:build-classpath', `-Dmdep.outputFile=${file}`];
  const run = await exec('mvn', args, { cwd: scratchDir });
  if (run.code !== 0) throw new Error(`Maven can't get the libraries:\n${run.output}`);
  return (await readFile(file, 'utf8')).trim();
}
