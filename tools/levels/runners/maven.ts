import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exec } from './exec.ts';
import { RunnerError, type Runner } from './types.ts';

const supportDir = fileURLToPath(new URL('../support/java/', import.meta.url));
const jpaSupportDir = fileURLToPath(new URL('../support/java-jpa/', import.meta.url));

export const mavenRunner: Runner = {
  async supportDirs(projectDir) {
    // The database helpers don't compile in a project without JPA.
    const pom = await readFile(join(projectDir, 'pom.xml'), 'utf8');
    return pom.includes('spring-boot-starter-data-jpa')
      ? [supportDir, jpaSupportDir]
      : [supportDir];
  },
  async run(projectDir, env = {}) {
    const offline = process.env.DEBUGGERY_MAVEN_OFFLINE === '1' ? ['-o'] : [];
    const { code, output } = await exec(
      'mvn',
      ['-B', '-q', ...offline, 'test', '-Dsurefire.failIfNoSpecifiedTests=false'],
      { cwd: projectDir, env },
    );
    if (
      /COMPILATION ERROR|Could not resolve dependencies|BUILD FAILURE[\s\S]*Non-resolvable/.test(
        output,
      )
    ) {
      throw new RunnerError(`The project doesn't build:\n${output}`);
    }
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
