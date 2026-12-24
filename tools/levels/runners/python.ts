import { fileURLToPath } from 'node:url';
import { exec } from './exec.ts';
import { RunnerError, type Runner } from './types.ts';

const supportDir = fileURLToPath(new URL('../support/python/', import.meta.url));

/** unittest turns a test file it can't import into a failed test, so its output has to tell. */
const DOES_NOT_LOAD = /Failed to import test module|NO TESTS RAN/;

export const pythonRunner: Runner = {
  async supportDirs() {
    return [supportDir];
  },
  async run(projectDir, env = {}) {
    // Without this, Python adds __pycache__ folders to the project.
    const { code, output } = await exec('python3', ['-B', '-m', 'unittest'], {
      cwd: projectDir,
      env,
    });
    if (DOES_NOT_LOAD.test(output)) {
      throw new RunnerError(`The project doesn't load:\n${output}`);
    }
    return { passed: code === 0, output };
  },
  failedOnMissingApi(output) {
    return /has no attribute|is not defined|got an unexpected keyword argument|takes \d+ positional|required (?:positional|keyword-only) argument/.test(
      output,
    );
  },
  probeCall(id, expression) {
    return `__import__("debuggery_probe").hit(${JSON.stringify(id)}, lambda: (${expression}))`;
  },
};
