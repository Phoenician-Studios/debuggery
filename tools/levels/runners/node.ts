import { fileURLToPath } from 'node:url';
import { exec } from './exec.ts';
import { linkPackages, reactTestArgs, usesReact } from './react.ts';
import { RunnerError, type Runner } from './types.ts';

const supportDir = fileURLToPath(new URL('../support/node/', import.meta.url));

/**
 * Output that means the project never got as far as running its tests. The TypeScript
 * codes come from Node's type stripping, which refuses syntax it can't simply erase,
 * such as enums and parameter properties.
 */
const DOES_NOT_LOAD =
  /SyntaxError|Cannot find module|ERR_MODULE_NOT_FOUND|bad option|ERR_(?:UNSUPPORTED|INVALID)_TYPESCRIPT_SYNTAX/;

export const nodeRunner: Runner = {
  async supportDirs() {
    return [supportDir];
  },
  async run(projectDir, env = {}) {
    const args = ['--test', '--experimental-test-isolation=none'];
    if (await usesReact(projectDir)) {
      await linkPackages(projectDir);
      args.unshift(...reactTestArgs.before);
      args.push(...reactTestArgs.files);
    }
    if (env.DEBUGGERY_PROBE_FILE) args.unshift('--import', `${supportDir}probe-setup.mjs`);
    const { code, output } = await exec(process.execPath, args, { cwd: projectDir, env });
    if (DOES_NOT_LOAD.test(output)) {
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
