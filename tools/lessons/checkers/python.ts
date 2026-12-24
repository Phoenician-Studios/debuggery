import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { exec } from '../../levels/runners/exec.ts';
import { difference, type Checker } from '../example.ts';

/** Runs each example as a program of its own. */
export const checkPython: Checker = async (examples, scratchDir) => {
  const mistakes: string[] = [];
  for (const { name, code, output } of examples) {
    const file = join(scratchDir, `${name}.py`);
    await writeFile(file, code);
    const run = await exec('python3', [file], { cwd: scratchDir });
    mistakes.push(...difference(name, run.output, output));
  }
  return mistakes;
};
