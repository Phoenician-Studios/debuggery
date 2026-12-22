import { fileURLToPath } from 'node:url';
import { exec } from './exec.ts';
import { RunnerError, type Runner } from './types.ts';

const supportDir = fileURLToPath(new URL('../support/node/', import.meta.url));

export const nodeRunner: Runner = {
  supportDir,
  async run(projectDir, env = {}) {
    const args = ['--test', '--experimental-test-isolation=none'];
    if (env.DEBUGGERY_PROBE_FILE) args.unshift('--import', `${supportDir}probe-setup.mjs`);
    const { code, output } = await exec(process.execPath, args, { cwd: projectDir, env });
    if (/SyntaxError|Cannot find module|ERR_MODULE_NOT_FOUND|bad option/.test(output)) {
      throw new RunnerError(`The project doesn't load:\n${output}`);
    }
    return { passed: code === 0, output };
  },
  failedOnMissingApi(output) {
    return /is not a function|is not defined|does not provide an export named/.test(output);
  },
  probeCall(id, expression) {
    return `globalThis.__debuggeryProbe?.(${JSON.stringify(id)}, () => (${expression}));`;
  },
};
