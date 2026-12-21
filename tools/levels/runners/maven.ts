import { fileURLToPath } from 'node:url';
import { exec } from './exec.ts';
import { RunnerError, type Runner } from './types.ts';

const supportDir = fileURLToPath(new URL('../support/java/', import.meta.url));

export const mavenRunner: Runner = {
  supportDir,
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
  probeCall(id, expression) {
    return `dev.debuggery.probe.Probe.hit(${JSON.stringify(id)}, ${expression});`;
  },
};
