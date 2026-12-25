import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exec, type ExecResult } from './exec.ts';
import { DownloadError, RunnerError, type Runner } from './types.ts';

const supportDir = fileURLToPath(new URL('../support/java/', import.meta.url));
const jpaSupportDir = fileURLToPath(new URL('../support/java-jpa/', import.meta.url));

interface MavenOptions {
  env?: Record<string, string> | undefined;
  /** Added to the command, such as `-Dtest=OneOfThem`. */
  args?: string[];
}

/**
 * Builds a project and runs its tests. Throws RunnerError if it doesn't build, and DownloadError if
 * Maven couldn't get what it needs to try.
 */
export async function runMavenTests(
  projectDir: string,
  { env = {}, args = [] }: MavenOptions = {},
): Promise<ExecResult> {
  const offline = process.env.DEBUGGERY_MAVEN_OFFLINE === '1' ? ['-o'] : [];
  const result = await exec(
    'mvn',
    ['-B', '-q', ...offline, 'test', '-Dsurefire.failIfNoSpecifiedTests=false', ...args],
    { cwd: projectDir, env },
  );
  if (result.code !== 0) throwIfNotBuilt(result.output);
  return result;
}

/** Tells a build that never got to the tests from one with failing tests. */
export function throwIfNotBuilt(output: string): void {
  if (/Could not transfer artifact|failed to transfer from/.test(output)) {
    throw new DownloadError(`Maven couldn't download what the project needs:\n${output}`);
  }
  if (/COMPILATION ERROR|could not be resolved|Could not resolve dependencies/.test(output)) {
    throw new RunnerError(`The project doesn't build:\n${output}`);
  }
}

export const mavenRunner: Runner = {
  async supportDirs(projectDir) {
    // The database helpers don't compile in a project without JPA.
    const pom = await readFile(join(projectDir, 'pom.xml'), 'utf8');
    return pom.includes('spring-boot-starter-data-jpa')
      ? [supportDir, jpaSupportDir]
      : [supportDir];
  },
  async run(projectDir, env) {
    const { code, output } = await runMavenTests(projectDir, { env });
    return { passed: code === 0, output };
  },
  failedOnMissingApi() {
    // A missing method or class is a compile error, which run() already throws.
    return false;
  },
  probeCall(id, expression) {
    // Java evaluates the argument before Probe.hit runs, so a throwing expression has to be
    // caught here. Otherwise it would escape into the Level and change what the code does.
    const quotedId = JSON.stringify(id);
    return (
      `try { dev.debuggery.probe.Probe.hit(${quotedId}, ${expression}); } ` +
      `catch (RuntimeException debuggeryProbeError) { ` +
      `dev.debuggery.probe.Probe.threw(${quotedId}, debuggeryProbeError); }`
    );
  },
};
